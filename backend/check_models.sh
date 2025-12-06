#!/bin/bash
# Read API Key from .env
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

if [ -z "$AI_API_KEY" ]; then
  echo "AI_API_KEY not found in .env"
  exit 1
fi

echo "Checking available models for API Key: ${AI_API_KEY:0:5}..."

curl "https://generativelanguage.googleapis.com/v1beta/models?key=$AI_API_KEY"
