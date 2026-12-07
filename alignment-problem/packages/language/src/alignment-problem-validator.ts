import type { ValidationAcceptor, ValidationChecks } from 'langium';
import type { AlignmentProblemAstType, Person } from './generated/ast.js';
import type { AlignmentProblemServices } from './alignment-problem-module.js';

/**
 * Register custom validation checks.
 */
export function registerValidationChecks(services: AlignmentProblemServices) {
    const registry = services.validation.ValidationRegistry;
    const validator = services.validation.AlignmentProblemValidator;
    const checks: ValidationChecks<AlignmentProblemAstType> = {
        Person: validator.checkPersonStartsWithCapital
    };
    registry.register(checks, validator);
}

/**
 * Implementation of custom validations.
 */
export class AlignmentProblemValidator {

    checkPersonStartsWithCapital(person: Person, accept: ValidationAcceptor): void {
        if (person.name) {
            const firstChar = person.name.substring(0, 1);
            if (firstChar.toUpperCase() !== firstChar) {
                accept('warning', 'Person name should start with a capital.', { node: person, property: 'name' });
            }
        }
    }

}
