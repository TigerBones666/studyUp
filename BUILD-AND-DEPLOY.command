#!/bin/bash
cd "$(dirname "$0")/speech-app"

echo "Installing dependencies (this only takes a while the first time)..."
npm install
if [ $? -ne 0 ]; then
  echo "npm install failed. Check errors above."
  read -p "Press enter to close..."
  exit 1
fi

echo
echo "Building StudyUp..."
npm run build
if [ $? -ne 0 ]; then
  echo "Build failed. Check errors above."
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
