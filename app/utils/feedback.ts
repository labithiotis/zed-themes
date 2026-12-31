import { addIntegration, feedbackIntegration } from '@sentry/react';

const feedback = feedbackIntegration({
  autoInject: false,
  colorScheme: 'system',
  showBranding: false,
  showName: false,
});

export async function openFeedbackForm() {
  addIntegration(feedback);
  const form = await feedback.createForm();
  form.appendToDom();
  form.open();
}
