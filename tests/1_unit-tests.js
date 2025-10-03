const chai = require('chai');
const assert = chai.assert;

const Solver = require('../controllers/sudoku-solver.js');
let solver;

suite('Unit Tests', () => {
    suite('validate', () => {
        test('validate a valid puzzle string with 81 characters', function () {
            solver = new Solver();
            assert.isTrue(solver.validate('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'));
        });
        test('validate an invalid puzzle string with invalid characters', function () {
            solver = new Solver();
            assert.isFalse(solver.validate('1?5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'));
        });
        test('validate an invalid puzzle string without 81 characters', function () {
            solver = new Solver();
            assert.isFalse(solver.validate('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.3'));
        });
    });
    suite('rowPlacement', () => {
        test('valid row placement', function () {
            solver = new Solver();
            assert.isTrue(solver.checkRowPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'A', '1', '1'));
        });
        test('invalid row placement', function () {
            solver = new Solver();
            assert.isFalse(solver.checkRowPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'A', '4', '1'));
        });
    });
    suite('colPlacement', () => {
        test('valid col placement', function () {
            solver = new Solver();
            assert.isTrue(solver.checkColPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'E', '2', '1'));
        });
        test('invalid col placement', function () {
            solver = new Solver();
            assert.isFalse(solver.checkColPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'E', '2', '9'));
        });
    });
    suite('regionPlacement', () => {
        test('valid region placement', function () {
            solver = new Solver();
            assert.isTrue(solver.checkRegionPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'B', '1', '9'));
        });
        test('invalid region placement', function () {
            solver = new Solver();
            assert.isFalse(solver.checkRegionPlacement('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.', 'B', '2', '5'));
        })
    });
    suite('solve', () => {
        test('valid solve', function () {
            solver = new Solver();
            assert.isNotFalse(solver.solve('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'));
        });
        test('invalid solve', function () {
            solver = new Solver();
            assert.isFalse(solver.solve('115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'));
        });
        test('complete solve', function () {
            solver = new Solver();
            assert.equal(solver.solve('1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.'),'135762984946381257728459613694517832812936745357824196473298561581673429269145378');
        });
    })
});
