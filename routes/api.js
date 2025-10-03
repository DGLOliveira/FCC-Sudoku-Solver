'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {

  let solver = new SudokuSolver();

  app.route('/api/check')
    .post((req, res) => {
      let puzzleString = req.body.puzzle;
      let coordinate = req.body.coordinate;
      let value = req.body.value;
      let conflict = [];
      if (!puzzleString || !coordinate || !value) {
        res.send({ error: "Required field(s) missing" });
      } else if (req.body.puzzle.length !== 81) {
        res.send({ error: "Expected puzzle to be 81 characters long" });
      } else if (!solver.validate(puzzleString)) {
        res.send({ error: "Invalid characters in puzzle" });
      } else if (value < 1 ||
        value > 9 ||
        isNaN(Number(value))) {
        res.send({ error: "Invalid value" });
      } else if (coordinate.length !== 2 ||
        isNaN(Number(coordinate[1])) ||
        Number(coordinate[1]) < 1 ||
        Number(coordinate[1]) > 9 ||
        coordinate[0].toUpperCase() < "A" ||
        coordinate[0].toUpperCase() > "I") {
        res.send({ error: "Invalid coordinate" });
      } else {
        if (!solver.checkRowPlacement(puzzleString, coordinate[0], coordinate[1], value)) conflict.push("row");
        if (!solver.checkColPlacement(puzzleString, coordinate[0], coordinate[1], value)) conflict.push("column");
        if (!solver.checkRegionPlacement(puzzleString, coordinate[0], coordinate[1], value)) conflict.push("region");
        if (conflict.length > 0) {
          res.send({ valid: false, conflict: conflict });
        } else {
          res.send({ valid: true });
        }
      }
    });

  app.route('/api/solve')
    .post((req, res) => {
      if (!req.body.puzzle) {
        res.send({ error: "Required field missing" });
      } else if (req.body.puzzle.length !== 81) {
        res.send({ error: "Expected puzzle to be 81 characters long" });
      } else if (!solver.validate(req.body.puzzle)) {
        res.send({ error: "Invalid characters in puzzle" });
      } else {
        let solution = solver.solve(req.body.puzzle);
        if (!solution) res.send({ error: "Puzzle cannot be solved" });
        else res.send({ solution: solver.solve(req.body.puzzle) });
      }
    });
};
