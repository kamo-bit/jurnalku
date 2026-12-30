const refuse = async () => { throw new Error("This test does not save anything."); };

export { refuse as createEntryAction, refuse as deleteEntryAction, refuse as togglePrivacyAction, refuse as updateEntryAction };
