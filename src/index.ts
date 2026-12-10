import { defineCustomElement } from './define-custom-element';
import { ActivityDetail } from './elements/activity-detail';
import { ActivityList } from './elements/activity-list';

defineCustomElement('pk-activity-list', ActivityList);
defineCustomElement('pk-activity-detail', ActivityDetail, {
  attributes: ['activity-id'],
});
