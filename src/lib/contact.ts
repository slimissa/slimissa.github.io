// Public contact details, in one place. No phone number on the web pages: it is only in the CV PDFs.
export const EMAIL = 'slimissabara@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/mohamed-salim-issa-a8536a365/';
export const GITHUB = 'https://github.com/slimissa';

/** A mailto link with the subject prefilled. */
export const mailto = (subject: string): string => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
