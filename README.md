# 도서 관리 시스템

## 사용 모듈

| 모듈 | 기능 |
|---|---|
| express | 서버 및 라우터 |
| ejs | HTML 렌더링 |
| mysql | 데이터베이스 연결 |
| dotenv | 환경변수 관리 |
| connect-multiparty | 파일 업로드 |
| fs | 파일 관리 (기본 내장 모듈) |
| path | 경로 관리 (기본 내장 모듈) |

## 실행 방법

1. MySQL 폴더의 SQL 파일을 실행하여 데이터베이스 생성
2. .env 파일 생성 및 DB 연결 정보 설정
3. npm install 명령어로 패키지 설치
4. npm start 명령어로 서버 실행
5. localhost:52273 접속

## 참고사항
node_modules는 용량 문제로 제외하였습니다.
npm install 실행 시 필요한 패키지가 설치됩니다.