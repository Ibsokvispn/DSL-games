import type { ValidationAcceptor, ValidationChecks } from 'langium';
import type { AlignmentProblemAstType, Board, Piece } from './generated/ast.js';
import type { AlignmentProblemServices } from './alignment-problem-module.js';

export function registerValidationChecks(services: AlignmentProblemServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.AlignmentProblemValidator;
    const checks: ValidationChecks<AlignmentProblemAstType> = {
        Board: validator.checkBoard,
        Piece: validator.checkPieceDefinitions,
        Game: validator.checkGame
    };
    registry.register(checks, validator);
}

export class AlignmentProblemValidator {
    checkBoard(board: Board, accept: ValidationAcceptor): void {
        if (Number(board.width) <= 0) {
            accept('error', 'Board width must be greater than zero.', { node: board, property: 'width' });
        }
        if (Number(board.height) <= 0) {
            accept('error', 'Board height must be greater than zero.', { node: board, property: 'height' });
        }
    }

    checkPieceDefinitions(piece: Piece, accept: ValidationAcceptor): void {
        if (Number(piece.number) <= 0) {
            accept('error', 'Piece quantity must be greater than zero.', { node: piece, property: 'number' });
        }
        if (unquote(piece.name).trim().length === 0) {
            accept('error', 'Piece name must not be empty.', { node: piece, property: 'name' });
        }
        if (unquote(piece.symbole).trim().length === 0) {
            accept('error', 'Piece symbol must not be empty.', { node: piece, property: 'symbole' });
        }
    }

    checkGame(game: AlignmentProblemAstType, accept: ValidationAcceptor): void {
        // Vérifie que le nombre de joueurs est supérieur à zéro
        if ('players' in game && Number(game.players) <= 0) {
            accept('error', 'Number of players must be greater than zero.', { node: game, property: 'players' });
        }
        if ('pieces' in game && Array.isArray(game.pieces)) {
            const pieceNames = new Set<string>();
            const pieceSymbolsAndCoulors = new Set<string>();
            for (const piece of game.pieces) {
                const pieceName = unquote(piece.name);
                if (pieceNames.has(pieceName)) {
                    accept('error', `Duplicate piece name: "${pieceName}".`, { node: piece, property: 'name' });
                } else {
                    pieceNames.add(pieceName);
                }
                // Vérifie les doublons de (symbole, couleur) pour les pièces
                const pieceSymbolAndColor = `${unquote(piece.symbol)}_${unquote(piece.color)}`;
                if (pieceSymbolsAndCoulors.has(pieceSymbolAndColor)) {
                    accept('error', `Duplicate piece symbol and color: "${pieceSymbolAndColor}".`, { node: piece, property: 'symbol' });
                } else {
                    pieceSymbolsAndCoulors.add(pieceSymbolAndColor);
                }
            }
        }
    }
}

function unquote(value: string): string {
    // Permet d'enlever les guillemets autour d'une chaîne de caractères si elle en a, sinon retourne la chaîne telle quelle.
    return value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1) : value;
}
