grammar AlignmentProblem

entry Game:
    'game' name=ID '{'
        'board' ':' board=Board
        'players' ':' playerCount=INT
        'pieces' ':'  pieces+=Piece (',' pieces+=Piece)*
        ('placement' ':' phase+=PhaseRules+)?
        'end' ':' endCondition=EndCondition
        ('moves' ':' '[' (moves+=MovePlayer1 moves+=MovePlayer2)* (moves+=MovePlayer1)? ']')?
    '}';

Board:
    width=INT 'x' height=INT
    ('shape' shape=BoardShape)?
    ('cell-effects' '{' cellEffects+=CellEffect+ '}')?;

BoardShape returns string:
    'square' | 'rectangle' | 'custom';

CellEffect:
    'cell' '(' x=INT ',' y=INT ')' ':' effect=STRING ';';

PhaseRules:
    phase=PhaseID ':' pos+=POS (',' pos+=POS)*;

POS:
    '(' case=Square ',' piece=[Piece:STRING] ')';

Rule:
    '(' (
        'when' when=STRING
        'then' then=STRING
    )')';

terminal COLOR: "RED" | "BLUE" | "YELLOW" | "PURPLE" | "GREEN" | "PINK" | "LIGHT_BROWN" | "DARK_BROWN" | "WHITE" | "BLACK";

Piece:
    name=STRING ':' '(' symbole=STRING ','
        number=INT ','
        color=COLOR ','
        caracteristic+=STRING*
    ')';


EndCondition:
    'align' ':' align=INT
    (condition?=('doesShareProperty' | 'doesNotShareProperty')?)?;


MovePlayer1:
    case=Square (won?='+')?;
MovePlayer2:
    case=Square (won?='+')?;

terminal Square: /[a-z][1-9]/;
terminal STRING: /"[^"]*"/;
terminal INT: /[1-9][0-9]*/;
terminal PhaseID: 'initialisation' | 'piece_choice' | 'placement';
terminal ID: /[a-zA-Z_][a-zA-Z0-9_]*/;



hidden terminal WS: /\s+/;
hidden terminal ML_COMMENT: /\/\*[\s\S]*?\*\//;
hidden terminal SL_COMMENT: /\/\/[^\n\r]*/;
