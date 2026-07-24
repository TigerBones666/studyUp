#!/bin/bash
DIR="$(dirname "$0")"
cd "$DIR/speech-app"
echo "Running build, please wait..." > "$DIR/diagnose-log.txt"
npm run build >> "$DIR/diagnose-log.txt" 2>&1
echo "BUILD_EXIT_CODE=$?" >> "$DIR/diagnose-log.txt"
echo "---DONE---" >> "$DIR/diagnose-log.txt"
open -e "$DIR/diagnose-log.txt"
