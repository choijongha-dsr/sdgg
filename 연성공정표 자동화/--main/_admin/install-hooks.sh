#!/bin/bash
# =============================================================
# DSR Git Hook 설치 스크립트
# 프로젝트 루트에서 실행하세요: bash _admin/install-hooks.sh
# =============================================================

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

# Git 저장소 확인
if [ ! -d ".git" ]; then
  echo -e "${RED}❌ 오류: .git 폴더가 없습니다. Git 저장소 루트에서 실행하세요.${NC}"
  exit 1
fi

HOOK_DIR=".git/hooks"
HOOK_FILE="$HOOK_DIR/pre-commit"
SOURCE_FILE="$(dirname "$0")/pre-commit"

# hooks 폴더가 없으면 생성
mkdir -p "$HOOK_DIR"

# pre-commit 파일 복사 및 실행 권한 부여
cp "$SOURCE_FILE" "$HOOK_FILE"
chmod +x "$HOOK_FILE"

echo -e "${GREEN}✅ DSR pre-commit hook 설치 완료!${NC}"
echo ""
echo "이제 git commit 실행 시 자동으로 보호 파일을 검사합니다."
echo "누락된 파일은 Git 이력에서 자동 복구됩니다."
