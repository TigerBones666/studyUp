#!/bin/bash
cd "$(dirname "$0")/speech-app"
echo "Starting StudyUp..."
open http://localhost:3000
npm start
