import { useState, useCallback } from 'react';
import { doc, getDoc, setDoc, updateDoc, collection, addDoc, increment } from 'firebase/firestore';
import { db } from '../config/firebase';
import { getRank, getToday } from '../data/constants';

const DEFAULT_USER = (name = 'Student') => ({
  name,
  totalXP: 0,
  streak: 0,
  lastStudyDate: null,
  badgesEarned: [],
  subjects: {
    calculus: { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} },
    cpp:      { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} },
    java:     { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} },
    assembly: { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} },
    speech:   { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} },
  },
});

export function useUserData() {
  const [userData, setUserData] = useState(null);
  const [rankUpEvent, setRankUpEvent] = useState(null); // { oldRank, newRank, totalXP }

  const initUserData = useCallback(async (uid, name) => {
    const data = DEFAULT_USER(name);
    await setDoc(doc(db, 'users', uid), data);
    return data;
  }, []);

  const loadUserData = useCallback(async (uid) => {
    const snap = await getDoc(doc(db, 'users', uid));
    let data;
    if (!snap.exists()) {
      data = await initUserData(uid, 'Student');
    } else {
      data = snap.data();
      // Ensure speech subject exists for old accounts
      if (!data.subjects?.speech) {
        data = { ...data, subjects: { ...data.subjects, speech: { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} } } };
      }
      // Check streak
      const today = getToday();
      const last = data.lastStudyDate;
      if (last) {
        const diff = Math.floor((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
        if (diff > 1 && data.streak > 0) {
          await updateDoc(doc(db, 'users', uid), { streak: 0 });
          data = { ...data, streak: 0 };
        }
      }
    }
    setUserData(data);
    return data;
  }, [initUserData]);

  const setGuestData = useCallback((name = 'Guest') => {
    setUserData(DEFAULT_USER(name));
  }, []);

  // Generic XP add (for non-calc subjects, sessions, logs)
  const addXP = useCallback(async (subject, xpAmount, problemsCount = 0, subcat = '', currentUser, isGuest) => {
    if (!userData) return;

    const today = getToday();
    const updatedData = { ...userData };
    updatedData.subjects = { ...updatedData.subjects };
    const sub = { ...(updatedData.subjects[subject] || { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} }) };
    const topics = { ...(sub.topics || {}) };

    // Update topic counts
    if (subcat && problemsCount > 0) {
      topics[subcat] = { xp: ((topics[subcat]||{}).xp||0) + xpAmount, problems: ((topics[subcat]||{}).problems||0) + problemsCount };
    }

    let subStreak = sub.streak || 0;
    if (sub.lastStudyDate) {
      const diff = Math.floor((new Date(today) - new Date(sub.lastStudyDate)) / (1000 * 60 * 60 * 24));
      if (diff === 1) subStreak++;
      else if (diff > 1) subStreak = 1;
    } else { subStreak = 1; }

    const newSub = { totalXP: (sub.totalXP||0) + xpAmount, totalProblems: (sub.totalProblems||0) + problemsCount, streak: subStreak, lastStudyDate: today, topics };
    updatedData.subjects[subject] = newSub;

    // Global XP + streak
    let globalStreak = updatedData.streak || 0;
    const last = updatedData.lastStudyDate;
    if (last) {
      const diff = Math.floor((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
      if (diff === 1) globalStreak++;
      else if (diff > 0) globalStreak = 1;
    } else { globalStreak = 1; }

    const oldTotalXP = updatedData.totalXP || 0;
    const newTotalXP = oldTotalXP + xpAmount;
    updatedData.totalXP = newTotalXP;
    updatedData.streak = globalStreak;
    updatedData.lastStudyDate = today;

    // Check rank up
    const oldRank = getRank(oldTotalXP);
    const newRank = getRank(newTotalXP);
    if (newRank.index > oldRank.index) {
      setRankUpEvent({ oldRank, newRank, totalXP: newTotalXP });
    }

    if (isGuest) {
      setUserData(updatedData);
      return { xp: xpAmount, toast: `+${xpAmount} XP! ⭐ (guest mode — not saved)` };
    }

    // Firestore update
    if (currentUser) {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        totalXP: increment(xpAmount),
        streak: globalStreak,
        lastStudyDate: today,
        [`subjects.${subject}`]: newSub,
      });
    }

    setUserData(updatedData);
    return { xp: xpAmount, toast: `+${xpAmount} XP saved! ⭐ (${newTotalXP.toLocaleString()} total)` };
  }, [userData]);

  // Calculus-specific XP (topic-aware)
  const addXPCalc = useCallback(async (topicId, xpAmount, problemsCount = 0, currentUser, isGuest) => {
    if (!userData) return;

    const today = getToday();
    const updatedData = { ...userData };
    updatedData.subjects = { ...updatedData.subjects };
    const calc = { ...(updatedData.subjects.calculus || { totalXP: 0, totalProblems: 0, streak: 0, lastStudyDate: null, topics: {} }) };
    const topics = { ...(calc.topics || {}) };
    const t = topics[topicId] || { xp: 0, problems: 0 };
    topics[topicId] = { xp: (t.xp||0) + xpAmount, problems: (t.problems||0) + problemsCount };

    let cstreak = calc.streak || 0;
    if (calc.lastStudyDate) {
      const diff = Math.floor((new Date(today) - new Date(calc.lastStudyDate)) / (1000 * 60 * 60 * 24));
      if (diff === 1) cstreak++;
      else if (diff > 1) cstreak = 1;
    } else { cstreak = 1; }

    const newCalc = { totalXP: (calc.totalXP||0) + xpAmount, totalProblems: (calc.totalProblems||0) + problemsCount, streak: cstreak, lastStudyDate: today, topics };
    updatedData.subjects.calculus = newCalc;

    let gstreak = updatedData.streak || 0;
    const last = updatedData.lastStudyDate;
    if (last) {
      const diff = Math.floor((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
      if (diff === 1) gstreak++;
      else if (diff === 0) {} // same day
      else gstreak = 1;
    } else { gstreak = 1; }

    const oldTotalXP = updatedData.totalXP || 0;
    const newTotalXP = oldTotalXP + xpAmount;
    updatedData.totalXP = newTotalXP;
    updatedData.streak = gstreak;
    updatedData.lastStudyDate = today;

    const oldRank = getRank(oldTotalXP);
    const newRank = getRank(newTotalXP);
    if (newRank.index > oldRank.index) setRankUpEvent({ oldRank, newRank, totalXP: newTotalXP });

    if (isGuest) {
      setUserData(updatedData);
      return { xp: xpAmount, toast: `+${xpAmount} XP! ⭐ (guest mode — not saved)` };
    }

    if (currentUser) {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        totalXP: increment(xpAmount),
        streak: gstreak,
        lastStudyDate: today,
        'subjects.calculus': newCalc,
      });
    }

    setUserData(updatedData);
    return { xp: xpAmount, toast: `+${xpAmount} XP saved! ⭐ (${newTotalXP.toLocaleString()} total)` };
  }, [userData]);

  const logWork = useCallback(async (subject, subcat, source, minutes, notes, xpAmount, currentUser, isGuest) => {
    if (currentUser && !isGuest) {
      await addDoc(collection(db, 'users', currentUser.uid, 'logs'), {
        subject, subcat, source, minutes, xp: xpAmount, notes, timestamp: new Date().toISOString(),
      });
    }
  }, []);

  const saveGradeHistory = useCallback(async (subject, filename, score, letter, correctness, quality, style, feedback, currentUser, isGuest) => {
    if (!currentUser || isGuest) return;
    await addDoc(collection(db, 'users', currentUser.uid, 'gradeHistory'), {
      subject, filename, score, letter, correctness, quality, style, feedback, timestamp: new Date().toISOString(),
    });
  }, []);

  const saveToPortfolio = useCallback(async (subject, filename, score, letter, correctness, quality, style, feedback, currentUser) => {
    if (!currentUser || score < 90) return;
    await addDoc(collection(db, 'users', currentUser.uid, 'portfolio'), {
      subject, filename, score, letter, correctness, quality, style, feedback, timestamp: new Date().toISOString(),
    });
  }, []);

  const clearRankUp = useCallback(() => setRankUpEvent(null), []);

  return {
    userData, setUserData, rankUpEvent, clearRankUp,
    initUserData, loadUserData, setGuestData,
    addXP, addXPCalc, logWork, saveGradeHistory, saveToPortfolio,
  };
}
