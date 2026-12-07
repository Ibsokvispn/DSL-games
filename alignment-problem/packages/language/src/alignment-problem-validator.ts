import type { ValidationChecks } from 'langium';
import type { AlignmentProblemAstType } from './generated/ast.js';
import type { AlignmentProblemServices } from './alignment-problem-module.js';

export function registerValidationChecks(services: AlignmentProblemServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.AlignmentProblemValidator;
    const checks: ValidationChecks<AlignmentProblemAstType> = {};
    registry.register(checks, validator);
}

export class AlignmentProblemValidator {}
