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

async function assertModelNoErrors(modelText: string): Promise<Game> {
    const services = createAlignmentProblemServices(EmptyFileSystem).AlignmentProblem;
    const document = await parseDocument(services, modelText);
    await services.shared.workspace.DocumentBuilder.build([document], { validation: true });

    expect(document.parseResult.parserErrors).toHaveLength(0);
    expect((document.diagnostics ?? []).filter(diagnostic => diagnostic.severity === 1)).toHaveLength(0);
    expect(document.parseResult.value).toBeDefined();
    return document.parseResult.value as Game;
}

async function assertModelErrors(modelText: string): Promise<void> {
    const services = createAlignmentProblemServices(EmptyFileSystem).AlignmentProblem;
    const document = await parseDocument(services, modelText);
    await services.shared.workspace.DocumentBuilder.build([document], { validation: true });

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
