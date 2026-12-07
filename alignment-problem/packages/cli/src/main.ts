import type { Game } from 'alignment-problem-language';
import { createAlignmentProblemServices, AlignmentProblemLanguageMetaData } from 'alignment-problem-language';
import chalk from 'chalk';
import { Command } from 'commander';
import { extractAstNode } from './util.js';
import { generateJavaScript } from './generator.js';
import { NodeFileSystem } from 'langium/node';
import * as url from 'node:url';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

const packagePath = path.resolve(__dirname, '..', 'package.json');
const packageContent = await fs.readFile(packagePath, 'utf-8');

export const generateAction = async (fileName: string, opts: GenerateOptions): Promise<void> => {
    const services = createAlignmentProblemServices(NodeFileSystem).AlignmentProblem;
    const model = await extractAstNode<Game>(fileName, services);
    const generatedFilePath = generateJavaScript(model, fileName, opts.destination);
    console.log(chalk.green(`JavaScript code generated successfully: ${generatedFilePath}`));
};

export const astAction = async (fileName: string): Promise<void> => {
    const services = createAlignmentProblemServices(NodeFileSystem).AlignmentProblem;
    const model = await extractAstNode<Game>(fileName, services);
    console.log(services.serializer.JsonSerializer.serialize(model, { space: 2, refText: true }));
};

export type GenerateOptions = {
    destination?: string;
}

export default function(): void {
    const program = new Command();

    program.version(JSON.parse(packageContent).version);

    const fileExtensions = AlignmentProblemLanguageMetaData.fileExtensions.join(', ');
    program
        .command('generate')
        .argument('<file>', `source file (possible file extensions: ${fileExtensions})`)
        .option('-d, --destination <dir>', 'destination directory of generating')
        .description('generates JavaScript code that prints the game name')
        .action(generateAction);

    program
        .command('ast')
        .argument('<file>', `source file (possible file extensions: ${fileExtensions})`)
        .description('prints the AST as JSON')
        .action(astAction);

    program.parse(process.argv);
}
