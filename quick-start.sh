#!/bin/bash

# Quick deployment script with interactive setup

set -e

echo "╔═══════════════════════════════════════╗"
echo "║   MeraLink Production Deployment     ║"
echo "║   Interactive Setup                   ║"
echo "╚═══════════════════════════════════════╝"
echo ""

# Function to generate random string
generate_secret() {
    openssl rand -base64 32 2>/dev/null || python3 -c "import secrets; print(secrets.token_urlsafe(32))"
}

# Check if .env exists
if [ -f .env ]; then
    echo "⚠️  .env file already exists!"
    read -p "Do you want to reconfigure? (y/N): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Using existing .env file..."
        echo ""
    else
        rm .env
    fi
fi

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Setting up environment configuration..."
    echo ""
    
    # MongoDB Password
    read -p "Enter MongoDB password (or press Enter to generate): " MONGO_PASS
    if [ -z "$MONGO_PASS" ]; then
        MONGO_PASS=$(generate_secret)
        echo "   Generated MongoDB password"
    fi
    
    # JWT Secret
    JWT_SECRET=$(generate_secret)
    echo "   Generated JWT secret"
    
    # Backend URL
    read -p "Enter your backend URL (default: http://localhost:8001): " BACKEND_URL
    BACKEND_URL=${BACKEND_URL:-http://localhost:8001}
    
    # Create .env file
    cat > .env << EOF
# MongoDB Configuration
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=${MONGO_PASS}
DB_NAME=meralink_production

# Backend Configuration  
JWT_SECRET=${JWT_SECRET}
CORS_ORIGINS=*

# Frontend Configuration
REACT_APP_BACKEND_URL=${BACKEND_URL}

# Optional: Google OAuth
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
# GOOGLE_REDIRECT_URI=
EOF

    echo "   ✅ .env file created"
    echo ""
fi

# Run health check
if [ -f health-check.sh ]; then
    echo "🔍 Running health check..."
    chmod +x health-check.sh
    if ./health-check.sh; then
        echo ""
    else
        echo ""
        echo "⚠️  Health check found issues. Continue anyway?"
        read -p "Continue? (y/N): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
fi

# Ask deployment type
echo "Select deployment type:"
echo "  1) Fresh deployment (build and start)"
echo "  2) Update existing (rebuild and restart)"
echo "  3) Development mode"
read -p "Enter choice (1-3): " -n 1 -r DEPLOY_TYPE
echo ""
echo ""

case $DEPLOY_TYPE in
    1)
        echo "🚀 Starting fresh deployment..."
        docker-compose -f docker-compose.prod.yml down -v 2>/dev/null || true
        docker-compose -f docker-compose.prod.yml build --no-cache
        docker-compose -f docker-compose.prod.yml up -d
        ;;
    2)
        echo "🔄 Updating existing deployment..."
        docker-compose -f docker-compose.prod.yml build
        docker-compose -f docker-compose.prod.yml up -d
        ;;
    3)
        echo "💻 Starting development mode..."
        docker-compose -f docker-compose.dev.yml down 2>/dev/null || true
        docker-compose -f docker-compose.dev.yml up -d
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo ""
echo "⏳ Waiting for services to start..."
sleep 10

# Show status
echo ""
echo "📊 Service Status:"
if [ "$DEPLOY_TYPE" = "3" ]; then
    docker-compose -f docker-compose.dev.yml ps
else
    docker-compose -f docker-compose.prod.yml ps
fi

echo ""
echo "╔═══════════════════════════════════════╗"
echo "║   ✅ Deployment Complete!             ║"
echo "╚═══════════════════════════════════════╝"
echo ""
echo "📱 Access your application:"
if [ "$DEPLOY_TYPE" = "3" ]; then
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:8001/api"
else
    echo "   Frontend: http://localhost"
    echo "   Backend:  http://localhost:8001/api"
fi
echo ""
echo "📋 Useful commands:"
if [ "$DEPLOY_TYPE" = "3" ]; then
    echo "   View logs:    docker-compose -f docker-compose.dev.yml logs -f"
    echo "   Stop:         docker-compose -f docker-compose.dev.yml down"
else
    echo "   View logs:    docker-compose -f docker-compose.prod.yml logs -f"
    echo "   Stop:         docker-compose -f docker-compose.prod.yml down"
    echo "   Backup DB:    docker exec meralink-mongodb mongodump --out=/data/backup"
fi
echo ""
echo "📖 Full documentation: See DEPLOYMENT_GUIDE.md"
echo ""
