import { EmptyFileSystem } from 'langium';
import { parseDocument } from 'langium/test';
import { describe, expect, test } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAlignmentProblemServices, type Game } from 'alignment-problem-language';

const examplesDirectory = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../../examples');
const read = (file: string): string => fs.readFileSync(path.join(examplesDirectory, file), 'utf-8');
const validPrograms = fs.readdirSync(examplesDirectory)
    .filter(entry => entry.startsWith('example'))
    .flatMap(directory => fs.readdirSync(path.join(examplesDirectory, directory))
        .filter(file => file.endsWith('.alpb'))
        .map(file => path.join(directory, file)));
const invalidPrograms = fs.readdirSync(path.join(examplesDirectory, 'invalid'))
    .filter(file => file.endsWith('.alpb'))
    .map(file => path.join('invalid', file));

async function buildModel(modelText: string) {
    const services = createAlignmentProblemServices(EmptyFileSystem).AlignmentProblem;
    const document = await parseDocument(services, modelText);
    await services.shared.workspace.DocumentBuilder.build([document], { validation: true });
    return document;
}

async function assertModelNoErrors(modelText: string): Promise<Game> {
    const document = await buildModel(modelText);

    expect(document.parseResult.parserErrors).toHaveLength(0);
    expect((document.diagnostics ?? []).filter(diagnostic => diagnostic.severity === 1)).toHaveLength(0);
    expect(document.parseResult.value).toBeDefined();
    return document.parseResult.value as Game;
}

async function assertModelErrors(modelText: string): Promise<void> {
    const document = await buildModel(modelText);

    const parserErrors = document.parseResult.parserErrors;
    const diagnostics = (document.diagnostics ?? []).filter(diagnostic => diagnostic.severity === 1);
    const expectedLine = modelText.match(/^\/\/ error: line (\d+)$/m);
    const expectedMessage = modelText.match(/^\/\/ message: (.+)$/m);

    expect(expectedLine, 'Invalid examples must declare the expected error line').not.toBeNull();
    expect(expectedMessage, 'Invalid examples must declare an expected error message').not.toBeNull();

    const errors = [
        ...parserErrors.map(error => ({ line: error.token.startLine, message: error.message })),
        ...diagnostics.map(diagnostic => ({
            line: diagnostic.range.start.line + 1,
            message: typeof diagnostic.message === 'string' ? diagnostic.message : diagnostic.message.value
        }))
    ];
    const line = Number(expectedLine![1]);
    const message = expectedMessage![1];

    expect(
        errors.some(error => error.line === line && error.message.includes(message)),
        `Expected an error on line ${line} containing "${message}", received: ${JSON.stringify(errors)}`
    ).toBe(true);
}

function validationModel(board: string, piece: string): string {
    return `game Example {
  board: ${board}
  players: 2
  pieces:
    ${piece}
  end:
    align: 3
}`;
}

describe('Valid example programs', () => {
    test.each(validPrograms)('%s', async file => {
        await assertModelNoErrors(read(file));
    });
});

describe('Invalid example programs', () => {
    test.each(invalidPrograms)('%s', async file => {
        await assertModelErrors(read(file));
    });
});

describe('Board and piece validation', () => {
    // Verifie les règles de validation
    test.each([
        {
            description: 'rejects a zero board width',
            board: '0 x 3',
            piece: '"X":("X", 1, RED, )',
            line: 2,
            message: 'Board width must be greater than zero.'
        },
        {
            description: 'rejects a zero board height',
            board: '3 x 0',
            piece: '"X":("X", 1, RED, )',
            line: 2,
            message: 'Board height must be greater than zero.'
        },
        {
            description: 'rejects a zero piece quantity',
            board: '3 x 3',
            piece: '"X":("X", 0, RED, )',
            line: 5,
            message: 'Piece quantity must be greater than zero.'
        },
        {
            description: 'rejects an empty piece name',
            board: '3 x 3',
            piece: '"":("X", 1, RED, )',
            line: 5,
            message: 'Piece name must not be empty.'
        },
        {
            description: 'rejects an empty piece symbol',
            board: '3 x 3',
            piece: '"X":("", 1, RED, )',
            line: 5,
            message: 'Piece symbol must not be empty.'
        }
    ])('$description', async ({ board, piece, line, message }) => {
        const document = await buildModel(validationModel(board, piece));
        expect(document.parseResult.parserErrors).toHaveLength(0);

        const errors = (document.diagnostics ?? [])
            .filter(diagnostic => diagnostic.severity === 1)
            .map(diagnostic => ({
                line: diagnostic.range.start.line + 1,
                message: typeof diagnostic.message === 'string' ? diagnostic.message : diagnostic.message.value
            }));

        expect(errors).toContainEqual({ line, message });
    });
});
