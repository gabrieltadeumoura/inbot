#!/bin/bash

# Script to create test database if it doesn't exist
# This script should be run before executing tests

# Load test environment variables
export $(grep -v '^#' .env.test | xargs)

# Extract database credentials from DATABASE_URL
DB_HOST="localhost"
DB_PORT="5454"
DB_USER="postgres"
DB_PASSWORD="postgres"
DB_NAME="inbot_test"

echo "🔍 Checking if test database exists..."

# Check if database exists
DB_EXISTS=$(PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'")

if [ "$DB_EXISTS" = "1" ]; then
  echo "✅ Test database '$DB_NAME' already exists"
else
  echo "📦 Creating test database '$DB_NAME'..."
  PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "CREATE DATABASE $DB_NAME;"

  if [ $? -eq 0 ]; then
    echo "✅ Test database '$DB_NAME' created successfully"
  else
    echo "❌ Failed to create test database"
    exit 1
  fi
fi

echo "🔧 Database setup complete!"
