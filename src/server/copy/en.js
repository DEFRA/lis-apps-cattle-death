// Data only: no imports and no functions. Keys are cattle.death.<kind>.<field>[.<scenario>].
export const en = {
  'cattle.death.title.start': 'Start or continue death report',
  'cattle.death.hint.startOrContinue':
    'If you start a new death report, your previous draft will be deleted.',
  'cattle.death.hint.continueDraft': 'Date started: {date}',
  'cattle.death.title.errorPrefix': 'Error: {title}',
  'cattle.death.error.startOrContinue.required':
    'Select if you want to start a new death report or continue your draft death report',
  'cattle.death.heading.errorSummary': 'There is a problem',
  'cattle.death.title.isRegistered':
    'Is the animal registered on your holding?',
  'cattle.death.error.isRegistered.required':
    'Select if the animal is already registered to your holding',
  'cattle.death.hint.isRegistered':
    'Select no if the animal has been given an animal ear tag number but died before being registered on the Livestock Reporting System.',
  'cattle.death.title.registeredAnimal': 'Animal details',
  'cattle.death.title.unregisteredAnimal': 'Animal details',
  'cattle.death.error.registeredEarTagNumber.required':
    'Enter all or part of the animal ear tag number you are reporting',
  'cattle.death.error.registeredEarTagNumber.tooLong':
    'Animal ear tag number must be 15 characters or fewer',
  'cattle.death.error.registeredEarTagNumber.notOnHolding':
    'This animal does not appear to be registered to your holding. If you believe this is incorrect, contact BCMS',
  'cattle.death.error.registeredEarTagNumber.alreadyReported':
    'This animal ear tag number has already been added to this report',
  'cattle.death.error.dateOfDeath.required': 'Enter the date the animal died',
  'cattle.death.error.dateOfDeath.invalid':
    'Date of death must be a real date, for example 01/05/2026',
  'cattle.death.error.dateOfDeath.future':
    'Date of death needs to be in the past',
  'cattle.death.label.earTagNumber': 'Animal ear tag number',
  'cattle.death.hint.earTagNumber':
    'Start typing all or part of the animal’s ear tag number, for example the last 3 digits or your herd mark',
  'cattle.death.label.dateOfDeath': 'Date of death',
  'cattle.death.hint.dateOfDeath':
    'Select from the calendar or enter manually, for example 27/3/2026',
  'cattle.death.hint.dateOfBirth':
    'Select from the calendar or enter manually, for example 27/3/2026',
  'cattle.death.error.unregisteredEarTagNumber.required':
    'Enter the animal ear tag number you are reporting',
  'cattle.death.error.unregisteredEarTagNumber.tooLong':
    'Animal ear tag number must be 15 characters or fewer',
  // A tag that is not one the holding can give the animal is worded as a
  // missing one, as the page only offers those.
  'cattle.death.error.unregisteredEarTagNumber.notAvailable':
    'Enter the animal ear tag number you are reporting',
  'cattle.death.error.unregisteredEarTagNumber.alreadyReported':
    'This animal ear tag number has already been added to this report',
  'cattle.death.error.dateOfBirth.required':
    'Enter the date the animal was born',
  'cattle.death.error.dateOfBirth.invalid':
    'Date of birth must be a real date, for example 01/05/2026',
  'cattle.death.error.dateOfBirth.future': 'Date of birth must be in the past',
  'cattle.death.error.dateOfDeath.beforeBirth':
    'Date of death cannot be before the date of birth',
  'cattle.death.error.sex.required': 'Select if the animal is male or female',
  'cattle.death.error.breed.required':
    'Enter the animal breed or breed code into the text box and select the correct one from the suggested options',
  'cattle.death.error.breed.tooLong': 'Breed must be 50 characters or fewer',
  'cattle.death.error.breed.unknown':
    'Enter the animal breed or breed code into the text box and select the correct one from the suggested options',
  'cattle.death.label.dateOfBirth': 'Date of birth',
  'cattle.death.label.sex': 'Sex of the animal',
  'cattle.death.label.breed': 'Breed',
  'cattle.death.hint.breed':
    'Start typing the breed or breed code and select from the list, or enter it in full',
  'cattle.death.title.checkAnimalDetails': 'Check animal details',
  'cattle.death.title.tagList': 'Report cattle deaths',
  'cattle.death.error.addAnother.required':
    'Select yes to report more deaths, or no to continue',
  'cattle.death.error.addAnother.noAnimals':
    'Add at least one animal before continuing',
  'cattle.death.error.addAnother.tooMany':
    'You can add up to {max} animals to one report. Select no to continue',
  'cattle.death.error.animals.incomplete':
    'Complete all required animal details before continuing',
  'cattle.death.body.tagList':
    'Select the animal ear tag number from the list to update the details. The status indicator shows which animals are ready to send.',
  'cattle.death.body.noAnimals': 'No deaths have been recorded.',
  'cattle.death.label.addAnother': 'Add more animals',
  'cattle.death.title.submit': 'Now send your cattle death report',
  'cattle.death.body.submit':
    'By sending this cattle death report you are confirming that, to the best of your knowledge, the details you are providing are correct.',
  'cattle.death.title.confirmation':
    '{count, plural, one {{count} death reported} other {{count} deaths reported}}',
  'cattle.death.body.confirmationReceived':
    '{count, plural, one {We have received your death report.} other {We have received your death reports.}} You will also receive a confirmation email.',
  'cattle.death.body.confirmationReviewed':
    '{count, plural, one {You will receive an email once your report has been reviewed} other {You will receive an email once your reports have been reviewed}} if it is successful or we require further information.',
  'cattle.death.heading.whatHappensNext': 'What happens next',
  'cattle.death.body.whatHappensNext':
    'Animal updates may take up to 24 hours to appear in your cattle on holding list.'
}
