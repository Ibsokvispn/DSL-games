# Explanation for the grammar of the language "AlignmentProblem"

This document aims to provide an explanation of the grammar used in the language "AlignmentProblem". 
The grammar defines the structure and rules for writing valid statements and expressions in this language.

The language "AlignmentProblem" is designed to express problems related to alignment in a formal and structured manner. 

## Types

We will first define the terminal types used in the language:
- `Square`: Represents a square in the alignment problem, which is a string of alphanumeric characters (letters and digits) that starts with a letter. The firt character of the string must be a letter, followed by a number greater or equal to 1. It is used to identify squares in the problem.
- `STRING`: Represents a string literal, which is a sequence of characters enclosed in double quotes. It can contain letters, digits, spaces, and special characters.
- `INT`: Represents an integer literal, which is a sequence of digits that can only be positive. It is used to represent numerical values in the language.
- `PhaseID`: Represents a phase identifier, which is either the string "initialisation", "piece_choice" or "placement_phase". It is used to indicate the current phase of the alignment problem.
- `ID`: Represents an identifier, which is a string of alphanumeric characters (letters and digits) that starts with a letter. It is used to name variables, functions, and other entities in the language.
- `COLOR`: Represents a color picked in the following list: "RED", "BLUE", "YELLOW", "PURPLE", "GREEN", "PINK", "LIGHT_BROWN", "DARK_BROWN", "WHITE", "BLACK". It is used to specify the color of pieces in the alignment problem.

There are also some non-terminal types that are used to define the structure of the language:
- `Board`: Represents the board in the alignment problem. The first argument is the size of the board, written as `INT x INT`. The second argument is optional, and represents the shape of the board as a `BoardShape` variable. The third argument is also optional, and may be used to add a special effect to a specific cell as a list of `CellEffect` variables. //TODO pas sûr de la grammaire ?
- `BoardShape`: Represents the shape of the board, which can be either "square", "rectangle", or "custom". It is used to define the layout of the board.
- `CellEffect`: Represents a special effect that can be applied to a specific cell on the board. The first argument is the position of the cell, written as `(INT x INT)`. The second argument is the effect to be applied, which can be either "block" or "bonus". It is used to modify the behavior of specific cells on the board. //TODO on s'est pas concentré sur cette partie
- `PhaseRules`: Represents the rules for a specific phase of the alignment problem. The first argument is the phase identifier of type `PhaseID`, followd by ":" and a list of `POS` variables. It is used to define the rules that govern the behavior of the game during a specific phase.
- `POS`: Represents a position on the board, which is defined as a `Square` variable for the placement, and a `PIECE` variable for the piece choice. It is used to specify the location of squares and pieces on the board.
- `Rule`: Represents a rule in the alignment problem, which is composed of a "when" case and a "then" case. Both are a `STRING` variable. It is used to define the conditions and consequences of specific actions in the game.
- `Piece`: Represents a piece in the alignment problem. The first argument is the name of the piece, which is a `STRING` variable. The second argument is the symbol used for the piece, which is a `STRING` variable. The third argument is the number of copies of the said piece, which is a `INT` variable. The fourth argument is the color of the piece, which is a `COLOR` variable. The fifth argument is the characteristics of the piece, which is a `STRING` variable. It is used to define the properties of pieces in the game.
- `EndCondition`: Represents the condition for ending the alignment problem. As the language is designed to express problems related to alignment, the first argument is the number of aligned pieces, which is a `INT` variable. The second argument is optional, and aims to specify if the pieces composing the alignment shall share some properties.
- ̀`MovePlayer`: //TODO on garde ?

## Grammar Rules

An AlignmentProblem statement consists of the following components:

```
entry Game:
    'game' name=ID '{'
        'board' ':' board=Board
        'players' ':' playerCount=INT
        'pieces' ':'  pieces+=Piece (',' pieces+=Piece)*
        ('placement' ':' phase+=PhaseRules+)?
        'end' ':' endCondition=EndCondition
        ('moves' ':' (moves+=MovePlayer1 moves+=MovePlayer2)* (moves+=MovePlayer1)? )?
    '}';
```

To illustrate the structure of an AlignmentProblem statement, here is an example:

```
game GameName {
  board: width x height [shape] [cell_effects]
  players: NumberOfPlayers
  pieces: "PieceName":("Symbol", NumberOfCopy, COLOR, CHARACTERISTICS)
  end: align: NumberOfAlignedPieces [properties]
}
```

