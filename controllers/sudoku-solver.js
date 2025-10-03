class SudokuSolver {

  validate(puzzleString) {
    if (puzzleString.match(/(\.|\d){81}/) && puzzleString.length == 81) return true
    return false
  }

  checkRowPlacement(puzzleString, row, column, value) {
    let rowIndex = row.toUpperCase().charCodeAt(0) - 65;
    let columnIndex = column - 1;
    let rowArray = puzzleString.match(/(\.|\d){9}/g)[rowIndex].split('');
    if (rowArray[columnIndex] == value || rowArray[columnIndex] == '.') {
      for (let i = 0; i < rowArray.length; i++) {
        if (rowArray[i] == value && i != columnIndex) {
          return false;
        }
      }
      return true;
    } else {
      return false;
    }
  }

  checkColPlacement(puzzleString, row, column, value) {
    let rowIndex = row.toUpperCase().charCodeAt(0) - 65;
    let columnIndex = column - 1;
    let columnArray = [];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (j == columnIndex) {
          columnArray.push(puzzleString[i * 9 + j]);
        }
      }
    }
    if (columnArray[rowIndex] == value || columnArray[rowIndex] == '.') {
      for (let i = 0; i < columnArray.length; i++) {
        if (columnArray[i] == value && i != rowIndex) {
          return false;
        }
      }
      return true;
    } else {
      return false;
    }
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    let rowIndex = row.toUpperCase().charCodeAt(0) - 65;
    let columnIndex = column - 1;
    let regionArray = [];
    let quadrant = [Math.floor(rowIndex / 3), Math.floor(columnIndex / 3)];
    let regionIndex = (rowIndex % 3 * 3) + (columnIndex % 3);
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (quadrant[0] == Math.floor(i / 3) && quadrant[1] == Math.floor(j / 3)) {
          regionArray.push(puzzleString[i * 9 + j]);
        }
      }
    }
    if (regionArray[regionIndex] == value || regionArray[regionIndex] == '.') {
      for (let i = 0; i < regionArray.length; i++) {
        if (regionArray[i] == value && i != regionIndex) {
          return false;
        }
      }
      return true;
    }
    return false;
  }

  solve(puzzleString) {
    if(!this.validate(puzzleString)) return false;
    let puzzle = puzzleString;
    //console.log('solving puzzle...');
    //let numberOfDots = puzzleString.match(/\./g).length;
    //First try recursive solving method, by checking if there is only one possible value for each empty spot, then replace the empty spot with the value
    //Then try Brute force method, try all possible solutions untill one is found
    //Create an array of arrays with all valid values for each empty spot in the puzzle
    let possibleSolutionArray = [];
    //Populate possibleSolutionArray with arrays of possible values for each empty spot in the puzzle
    let flagNewPuzzle = false;
    do {
      flagNewPuzzle = false;
      //console.log(puzzle);
      for (let rowIndex = 0; rowIndex < 9; rowIndex++) {
        for (let colIndex = 0; colIndex < 9; colIndex++) {
          //If the value is empty
          if (puzzle[rowIndex * 9 + colIndex] == '.') {
            possibleSolutionArray[rowIndex * 9 + colIndex] = [];
            //Try all possible values
            for (let num = 1; num < 10; num++) {
              if (this.checkRowPlacement(puzzle, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, num) &&
                this.checkColPlacement(puzzle, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, num) &&
                this.checkRegionPlacement(puzzle, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, num)) {
                possibleSolutionArray[rowIndex * 9 + colIndex].push(num);
              }
            }
            //If there is only one possible value, replace the array with the value
            if (possibleSolutionArray[rowIndex * 9 + colIndex].length === 1) {
              flagNewPuzzle = true;
              puzzle = puzzle.substr(0, rowIndex * 9 + colIndex) + (possibleSolutionArray[rowIndex * 9 + colIndex][0]).toString() + puzzle.substr(rowIndex * 9 + colIndex + 1);
              possibleSolutionArray[rowIndex * 9 + colIndex] = possibleSolutionArray[rowIndex * 9 + colIndex][0];
            }
          }
          //If the value is already determined, place it in the array
          else {
            possibleSolutionArray[rowIndex * 9 + colIndex] = Number(puzzle[rowIndex * 9 + colIndex]);
          }
        }
      }
    } while (flagNewPuzzle === true);
    //Check if the puzzle is already solved
    if(!puzzle.match(/\./)){ 
      //console.log('solved recursively');
      return puzzle 
    };
    //Calculate number of possible solutions and remaining number of undetermined values
    let numberOfPossibleSolutions = 1;
    let numberOfsubArrays = 0;
    for (let i = 0; i < possibleSolutionArray.length; i++) {
      if (typeof possibleSolutionArray[i] === 'object') {
        numberOfPossibleSolutions *= possibleSolutionArray[i].length;
        numberOfsubArrays++;
      }
    }
    
    let solution = '';
    let solved = true;

    //Reduce possibleSolutionArray to only the undetermined values
    let reducedSolutionArray = [];
    possibleSolutionArray.reduce(
      (_accumulator, currentValue) => {
        if (typeof currentValue === 'object') {
          reducedSolutionArray.push(currentValue.length);
        }
      }
    )
    
    //Array of indices for each subarray in possibleSolutionArray
    //used to track which value to use from each subarray in the solution
    let arrayIndex = [];
    for (let i = 0; i < numberOfsubArrays; i++) {
      arrayIndex[i] = 0;
    }
    //Try all possible solutions untill one is found
    for (let i = 0; i < numberOfPossibleSolutions; i++) {
      let arrayIndexIndex = 0;
      //Create the possible solution string
      solution = '';
      for (let j = 0; j < 81; j++) {
        if (typeof possibleSolutionArray[j] === 'object') {
          solution += String(possibleSolutionArray[j][arrayIndex[arrayIndexIndex]]);
          arrayIndexIndex++;
        } else {
          solution += String(possibleSolutionArray[j]);
        }
      }
      //console.log(solution + ' current:' + i + ' of ' + numberOfPossibleSolutions);
      //test the solution, assume correct untill proven wrong
      solved = true;
      for (let rowIndex = 0; rowIndex < 9; rowIndex++) {
        for (let colIndex = 0; colIndex < 9; colIndex++) {
          if (!this.checkRowPlacement(solution, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, solution[rowIndex * 9 + colIndex]) ||
            !this.checkColPlacement(solution, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, solution[rowIndex * 9 + colIndex]) ||
            !this.checkRegionPlacement(solution, String.fromCharCode('A'.charCodeAt(0) + rowIndex), colIndex + 1, solution[rowIndex * 9 + colIndex])) {
            solved = false;
            break;
          }
        }
        if (!solved) break;
      }
      if (solved) {
        break;
      } else {
        //if all solutions have been tried, force break
        //this is a backup in case the number of possible solutions is too high
        if (arrayIndex[0] === reducedSolutionArray[0] - 1) {
          break;
        }
        //Get next combination for the solution
        for (let l = arrayIndex.length - 1; l >= 0; l--) {
          if (arrayIndex[l] < reducedSolutionArray[l] - 1) {
            arrayIndex[l]++;
            break;
          } else {
            arrayIndex[l] = 0;
          }
        }
      }
    }
    //Verify and deliver result
    if (solved && solution.length === 81 && !solution.match(/\./)) {
      //console.log('solved with brute force');
      return solution;
    } else {
      //console.log('No solution found');
      return false;
    }
  }
}

module.exports = SudokuSolver;

