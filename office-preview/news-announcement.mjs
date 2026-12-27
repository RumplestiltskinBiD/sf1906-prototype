// Presentation metadata only: existing midgame saves are not interrupted,
// starter drafts and future City Hall sessions each announce one new issue.
export function initializeNewsAnnouncement(state){
 if(!Number.isInteger(state.uiNewsAnnouncementRound))
  state.uiNewsAnnouncementRound=state.phase==='draft'?0:state.round;
 return state;
}
export function annualNewsDue(state,issue){
 return !!issue&&state.phase==='declare'&&state.uiNewsAnnouncementRound!==state.round;
}
