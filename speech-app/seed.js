const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyAqk9emhMoj8MkA-r5w0c4tyZ3ZwYPNh0U",
  authDomain: "studyup-4fa6f.firebaseapp.com",
  projectId: "studyup-4fa6f",
  storageBucket: "studyup-4fa6f.firebasestorage.app",
  messagingSenderId: "899874316406",
  appId: "1:899874316406:web:7e600d7f2c866a40127f57"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const scenarios = [
  { title: "Greeting a Classmate", prompt: "You see a friend in the hallway. Say hello and ask them how they're doing.", category: "greeting", visibility: "public" },
  { title: "Joining a Group", prompt: "A group of classmates are talking. Walk up and greet them, then ask if you can join the conversation.", category: "peer_interaction", visibility: "public" },
  { title: "Asking to Sit at Lunch", prompt: "You see friends eating lunch. Walk over and ask: 'Can I sit with you guys?'", category: "peer_interaction", visibility: "public" },
  { title: "Sharing Your Opinion", prompt: "Your friends are talking about their favorite movies. Tell them about a movie YOU like and why.", category: "expressing_opinion", visibility: "public" },
  { title: "Starting a Conversation About a Hobby", prompt: "You want to tell a classmate about something you enjoy doing (sports, gaming, art, music, etc.). Start the conversation and tell them about your hobby.", category: "peer_interaction", visibility: "public" },
  { title: "Giving Someone a Compliment", prompt: "You like something about a classmate (their cool shirt, they did well in class, etc.). Walk up and give them a genuine compliment.", category: "peer_interaction", visibility: "public" },
  { title: "Making Plans with a Friend", prompt: "A friend asks what you want to do this weekend. Suggest something fun you both could do together.", category: "peer_interaction", visibility: "public" },
  { title: "Responding to a Joke", prompt: "A classmate tells you a funny joke. Respond naturally - you can laugh, smile, and say something like 'that's funny' or 'I don't get it, can you explain?'", category: "peer_interaction", visibility: "public" },
  { title: "Asking for Help from a Classmate", prompt: "You don't understand something in class. Ask a classmate next to you for help understanding it.", category: "peer_interaction", visibility: "public" },
  { title: "Greeting Someone You Haven't Seen", prompt: "You run into a friend you haven't talked to in a while. Greet them warmly and ask what they've been up to.", category: "greeting", visibility: "public" },
  { title: "Saying Goodbye", prompt: "You're leaving to go to your next class. Say goodbye to your friends in a friendly way.", category: "peer_interaction", visibility: "public" },
  { title: "Talking About Your Weekend", prompt: "A friend asks: 'What did you do this weekend?' Tell them about something you did.", category: "peer_interaction", visibility: "public" },
  { title: "Asking to Borrow Something", prompt: "You need to borrow a pen or pencil from a classmate. Ask them politely.", category: "peer_interaction", visibility: "public" },
  { title: "Apologizing to a Friend", prompt: "You said something that upset your friend. Apologize to them and explain what you meant.", category: "peer_interaction", visibility: "public" },
  { title: "Talking About Your Interests", prompt: "Someone asks you: 'What do you like to do?' Tell them about 2-3 things you enjoy.", category: "expressing_opinion", visibility: "public" }
];

async function seed() {
  console.log('Seeding scenarios...');
  for (const scenario of scenarios) {
    await addDoc(collection(db, 'speakingScenariosSEN'), {
      ...scenario,
      createdAt: new Date()
    });
    console.log('Added:', scenario.title);
  }
  console.log('Done! All 15 scenarios added.');
  process.exit(0);
}

seed().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
