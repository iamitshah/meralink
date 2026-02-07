#!/bin/bash

# MeraLink Production Deployment Script
# This script helps you deploy MeraLink using Docker Compose

set -e

echo "🚀 MeraLink Production Deployment"
echo "=================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.production .env
    echo "⚠️  IMPORTANT: Please edit .env file and update the following:"
    echo "   - MONGO_ROOT_PASSWORD"
    echo "   - JWT_SECRET"
    echo "   - REACT_APP_BACKEND_URL (if deploying to a domain)"
    echo ""
    read -p "Press Enter to continue after editing .env file..."
fi

# Load environment variables
export $(cat .env | grep -v '^#' | xargs)

echo "🔧 Building Docker images..."
docker-compose -f docker-compose.prod.yml build

echo ""
echo "🐳 Starting services..."
docker-compose -f docker-compose.prod.yml up -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
echo ""
echo "🏥 Checking service health..."
docker-compose -f docker-compose.prod.yml ps

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📱 Access your application:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:8001/api"
echo ""
echo "📊 View logs:"
echo "   All services: docker-compose -f docker-compose.prod.yml logs -f"
echo "   Frontend only: docker-compose -f docker-compose.prod.yml logs -f frontend"
echo "   Backend only: docker-compose -f docker-compose.prod.yml logs -f backend"
echo ""
echo "🛑 Stop services:"
echo "   docker-compose -f docker-compose.prod.yml down"
echo ""
echo "🗑️  Remove all data (including database):"
echo "   docker-compose -f docker-compose.prod.yml down -v"
echo ""
