const chai = require("chai");
const chaiHttp = require('chai-http');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);
const Browser = require('zombie');

suite('Functional Tests', () => {
    suite('POST /api/solve', () => {
        test('Valid Puzzle', function (done) {
            chai
                .request(server)
                .post('/api/solve')
                .send({ puzzle: '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.' })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.solution, '135762984946381257728459613694517832812936745357824196473298561581673429269145378');
                    done();
                });
        });
        test('Empty Puzzle', function (done) {
            chai
                .request(server)
                .post('/api/solve')
                .send({ puzzle: '' })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'Required field missing');
                    done();
                });
        });
        test('Bad Characters', function (done) {
            chai
                .request(server)
                .post('/api/solve')
                .send({ puzzle: '1?5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.' })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'Invalid characters in puzzle');
                    done();
                });
        });
        test('Wrong Length', function (done) {
            chai
                .request(server)
                .post('/api/solve')
                .send({ puzzle: '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.3' })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'Expected puzzle to be 81 characters long');
                    done();
                });
        });
        test('Unsolvable puzzle', function (done) {
            chai
                .request(server)
                .post('/api/solve')
                .send({ puzzle: '115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.' })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.error, 'Puzzle cannot be solved');
                    done();
                });
        });
    });


    Browser.site = 'http://0.0.0.0:3000';
    let browser = new Browser();
    suiteSetup(function (done) {
        return browser.visit('/', done);
    });

    suite('GET /api/check', () => {
        test('Valid inputs', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'A2');
            browser.fill('value', '3');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', '{"valid":true}');
                done();
            });
        });
        test('Single conflict', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'A4');
            browser.fill('value', '1');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', '{"valid": false, "conflict": ["row"]}');
                done();
            });
        });
        
        test('Two conflicts', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'A2');
            browser.fill('value', '6');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', '{"valid": false, "conflict": ["column", "region"]}');
                done();
            });
        });
        test('All conflicts', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'B2');
            browser.fill('value', '6');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', '{"valid": false, "conflict": ["row", "column", "region"]}');
                done();
            });
        });
        test('Missing fields', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', 'Required field(s) missing');
                done();
            });
        });
        test('Invalid characters', function (done) {
            browser.fill('puzzle', '1?5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'A2');
            browser.fill('value', '3');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', 'Invalid characters in puzzle');
                done();
            });
        });
        test('Incorrect puzzle length', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.3');
            browser.fill('coordinate', 'A2');
            browser.fill('value', '3');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', 'Expected puzzle to be 81 characters long');
                done();
            });
        });
        test('Invalid coordinate', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'J2');
            browser.fill('value', '3');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', 'Invalid coordinate');
                done();
            });
        });
        test('Invalid value', function (done) {
            browser.fill('puzzle', '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.');
            browser.fill('coordinate', 'A2');
            browser.fill('value', '10');
            browser.pressButton('Check Placement', () => {
                browser.assert.success();
                browser.assert.element('span#error');
                browser.assert.attribute('span#error', 'Invalid value');
                done();
            });
        });
    });
});

