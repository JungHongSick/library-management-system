// 필요한 모듈들
var express = require('express');
var router = express.Router();
var fs = require('fs');
var ejs = require('ejs');
var mysql = require('mysql');
var dotenv = require('dotenv');
var multipart = require('connect-multiparty');
var path = require('path');

// .env 파일에서 환경변수 불러오기
dotenv.config();

// 이미지 업로드 미들웨어 및 저장 경로 설정
var upload = multipart({
  uploadDir: './public/images'
})

// MySQL 데이터베이스 연결 설정
let client = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USERID,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  dateStrings: true
})

// 도서 목록 조회
router.get('/', function (req, res, next) {
  fs.readFile('./html/list.html', 'utf8', function (err, html) {
    client.query('SELECT* FROM book', function (err, result) {
      if (err) {
        return console.log('SELECT ALL의 오류가 발생했습니다. ', err);
      } else {
        res.send(ejs.render(html, { data: result }));
      }
    })
  })
});

// 도서 등록 페이지 이동
router.get('/insert', function (req, res) {
  fs.readFile('./html/insert.html', 'utf8', function (err, html) {
    if (err) {
      console.log('해당 페이지를 불러올 수 없습니다.', err);
    } else {
      res.send(html);
    }
  })
})

// 도서 수정 페이지 및 기존 도서 정보 조회
router.get('/edit/:id', function (req, res) {
  fs.readFile('./html/edit.html', 'utf8', function (err, html) {
    client.query('SELECT* FROM book WHERE book_id =?', [req.params.id], function (err, result) {
      if (err) {
        return console.log('book 테이블 book_id가 맞지 않습니다.', err)
      } else {
        res.send(ejs.render(html, { data: result[0] }));
      }
    })
  })
})

// 도서 정보 및 리뷰 목록 조회
router.get('/review/:id', function (req, res) {
  fs.readFile('./html/review.html', 'utf8', function (err, html) {
    // 도서 번호를 기준으로 도서 정보 조회
    client.query('SELECT* FROM book WHERE book_id = ?', [req.params.id], function (err, result) {
      if (err) {
        return console.log('book 테이블 book_id가 맞지 않습니다.', err);
      }
      // 해당 도서에 등록된 전체 리뷰 조회
      client.query('SELECT* FROM book_view WHERE book_id = ?', [req.params.id], function (err, reviewresult) {
        if (err) {
          return console.log('book_view 테이블 book_id가 맞지 않습니다. ', err);
        } else {
          // 도서 정보는 단일 객체, 리뷰는 배열로 전달
          res.send(ejs.render(html, { data: result[0], reviews: reviewresult }))
        }
      })
    })
  })
})

// 도서 삭제
router.get('/delete/:id', function (req, res) {
  client.query('DELETE FROM book WHERE book_id = ?', [req.params.id], function (err, result) {
    if (err) {
      return console.log('DELETE문에 오류가 발생했습니다. ', err);
    } else {
      res.redirect('/');
    }
  })
})

// 도서 등록 및 이미지 업로드
router.post('/insert', upload, function (req, res) {
  // 사용자가 전송한 폼 데이터 및 이미지 정보 추출
  var body = req.body;
  var image = req.files.image;

  // 이미지 파일명 추출 및 최종 저장 경로 설정
  var imageName = path.basename(image.name);
  var outputPath = './public/images/' + imageName;

  // 동일한 이름의 이미지가 존재하는 경우
  // 업로드된 임시 파일을 삭제하여 중복 저장 방지
  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(image.path);
  } else {
    // 임시 이미지 파일을 최종 저장 경로로 이동
    fs.renameSync(image.path, outputPath);
  }

  client.query('INSERT INTO book (title, author, publisher, pub_date, tot_page, isbn, price, image) VALUES(?,?,?,?,?,?,?,?)',
    [body.title, body.author, body.publisher, body.publishdate, body.pages, body.isbn, body.price, imageName], function (err, result) {
      if (err) {
        return console.log('INSERT문에 오류가 발생했습니다.', err);
      } else {
        res.redirect('/');
      }
    })
})

// 도서 정보 수정
router.post('/edit/:id', function (req, res) {
  var body = req.body;
  client.query('UPDATE book SET title=?, author=?, publisher=?, pub_date=?, tot_page=?, isbn=?, price=? WHERE book_id=?',
    [body.title, body.author, body.publisher, body.publishdate, body.pages, body.isbn, body.price, req.params.id], function (err, result) {
      if (err) {
        return console.log('UPDATE문에 오류가 발생했습니다.', err);
      } else {
        res.redirect('/');
      }
    })
})

// 도서 리뷰 등록
router.post('/review/:id', function (req, res) {
  var body = req.body;
  client.query('INSERT INTO book_view (writer, content, book_id) VALUES(?,?,?)', [body.writer, body.content, req.params.id], function (err, result) {
    if (err) {
      return console.log('INSERT문에 오류가 발생했습니다.', err);
    }
    res.redirect('/review/' + req.params.id);
  })
})

module.exports = router;

