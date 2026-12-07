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
    expect(parserErrors.length + diagnostics.length).toBeGreaterThan(0);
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
