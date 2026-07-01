#!/usr/bin/env bash

# Exit immediately if any command fails
set -e

# Change to the project root directory
cd "$(dirname "$0")"

# Clean up background processes on exit
trap 'kill $(jobs -p) 2>/dev/null || true; echo -e "\nStopped all servers."' EXIT

echo "=================================================="
echo " Starting ServiceHub - Local Marketplace Demo"
echo "=================================================="

# 1. Start backend in background
echo "Starting FastAPI Backend server on http://localhost:8000..."
PYTHONPATH=backend backend/venv/bin/python backend/run.py &
sleep 2 # Let the database checking and seeding initialize

# 2. Start frontend
echo "Starting Vite Frontend dev server on http://localhost:5173..."
npm --prefix frontend run dev &

# Wait for both background processes
wait
