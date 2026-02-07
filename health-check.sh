#!/bin/bash

# Production Health Check Script for MeraLink
# Run this before deploying to production

echo "🔍 MeraLink Production Health Check"
echo "===================================="
echo ""

ERRORS=0
WARNINGS=0

# Check 1: Environment file
echo "1️⃣  Checking environment configuration..."
if [ ! -f .env ]; then
    echo "   ❌ .env file not found!"
    ERRORS=$((ERRORS + 1))
else
    echo "   ✅ .env file exists"
    
    # Check for default passwords
    if grep -q "change_this" .env; then
        echo "   ⚠️  WARNING: Default passwords detected in .env"
        WARNINGS=$((WARNINGS + 1))
    fi
    
    # Check JWT_SECRET length
    JWT_LEN=$(grep "JWT_SECRET" .env | cut -d'=' -f2 | wc -c)
    if [ $JWT_LEN -lt 32 ]; then
        echo "   ⚠️  WARNING: JWT_SECRET should be at least 32 characters"
        WARNINGS=$((WARNINGS + 1))
    else
        echo "   ✅ JWT_SECRET length is sufficient"
    fi
fi

echo ""

# Check 2: Docker
echo "2️⃣  Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    echo "   ❌ Docker is not installed"
    ERRORS=$((ERRORS + 1))
else
    echo "   ✅ Docker is installed: $(docker --version)"
fi

echo ""

# Check 3: Docker Compose
echo "3️⃣  Checking Docker Compose..."
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "   ❌ Docker Compose is not installed"
    ERRORS=$((ERRORS + 1))
else
    if command -v docker-compose &> /dev/null; then
        echo "   ✅ Docker Compose is installed: $(docker-compose --version)"
    else
        echo "   ✅ Docker Compose is installed: $(docker compose version)"
    fi
fi

echo ""

# Check 4: Required files
echo "4️⃣  Checking required files..."
REQUIRED_FILES=(
    "docker-compose.prod.yml"
    "backend/Dockerfile.prod"
    "backend/server.py"
    "backend/requirements.txt"
    "frontend/Dockerfile.prod"
    "frontend/nginx.conf"
    "frontend/package.json"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        echo "   ❌ Missing required file: $file"
        ERRORS=$((ERRORS + 1))
    fi
done

if [ $ERRORS -eq 0 ]; then
    echo "   ✅ All required files present"
fi

echo ""

# Check 5: Port availability
echo "5️⃣  Checking port availability..."
PORTS=(80 443 8001 27017)

for port in "${PORTS[@]}"; do
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        echo "   ⚠️  WARNING: Port $port is already in use"
        WARNINGS=$((WARNINGS + 1))
    fi
done

if [ $WARNINGS -eq 0 ]; then
    echo "   ✅ All required ports are available"
fi

echo ""

# Check 6: Disk space
echo "6️⃣  Checking disk space..."
AVAILABLE=$(df -h / | awk 'NR==2 {print $4}' | sed 's/G//')
if [ $(echo "$AVAILABLE < 5" | bc) -eq 1 ]; then
    echo "   ⚠️  WARNING: Less than 5GB disk space available"
    WARNINGS=$((WARNINGS + 1))
else
    echo "   ✅ Sufficient disk space available"
fi

echo ""

# Check 7: Memory
echo "7️⃣  Checking available memory..."
if command -v free &> /dev/null; then
    AVAILABLE_MEM=$(free -g | awk 'NR==2 {print $7}')
    if [ $AVAILABLE_MEM -lt 2 ]; then
        echo "   ⚠️  WARNING: Less than 2GB memory available"
        WARNINGS=$((WARNINGS + 1))
    else
        echo "   ✅ Sufficient memory available"
    fi
else
    echo "   ⚠️  Cannot check memory (free command not available)"
    WARNINGS=$((WARNINGS + 1))
fi

echo ""
echo "=================================="
echo "📊 Health Check Summary"
echo "=================================="
echo "Errors: $ERRORS"
echo "Warnings: $WARNINGS"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo "✅ All checks passed! Ready for production deployment."
    echo ""
    echo "Next steps:"
    echo "  1. Review .env file and ensure all values are set"
    echo "  2. Run: ./deploy.sh"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo "⚠️  Checks passed with warnings. Review warnings before deploying."
    exit 0
else
    echo "❌ Health check failed! Fix errors before deploying."
    exit 1
fi
