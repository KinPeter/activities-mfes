import { defineCustomElement } from './define-custom-element';
import { ActivityStats } from './elements/activity-stats';

defineCustomElement('pk-activity-stats', ActivityStats, {
  attributes: ['refetch-key'],
  properties: ['context'],
});
