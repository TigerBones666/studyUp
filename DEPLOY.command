#!/bin/bash
cd "$(dirname "$0")/speech-app"

echo "Installing dependencies..."
echo
npm install

if [ $? -ne 0 ]; then
  echo
  echo "*** NPM INSTALL FAILED - check errors above ***"
  read -p "Press enter to close..."
  exit 1
fi

echo
echo "Building StudyUp..."
echo
npm run build

if [ $? -ne 0 ]; then
  echo
  echo "*** BUILD FAILED - check errors above ***"
  read -p "Press enter to close..."
  exit 1
fi

echo
echo "========================================"
echo " BUILD COMPLETE!"
echo " Now drag the \"build\" folder to Netlify:"
echo " speech-app/build"
echo " -> app.netlify.com -> studyupspeech -> Deploys"
echo "========================================"
echo
read -p "Press enter to close..."
