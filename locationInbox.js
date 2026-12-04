import {normalizedDestination} from './customerLocation';
import {locationAssignmentActive} from './deliveryPolicy';

export const inboxAssignmentActive=locationAssignmentActive;

export function locationInboxRows(assignments,focusedId='',tracking=null) {
 return (assignments||[]).filter(inboxAssignmentActive).map((assignment,index)=>({
  number:index+1,
  assignment,
  destination:normalizedDestination(assignment)||
   (String(tracking?.assignmentId||'')===String(assignment.id)?
    normalizedDestination(tracking?.destination):null)
 }));
}
