// ============================================================
// START-UP: wires the buttons and shows the world map.
// ============================================================
(function () {
  const $ = (s) => document.querySelector(s);
  SDQ.Level.init();

  $("#btn-deck").onclick = () => { SDQ.UI.renderDeck(); SDQ.UI.showScreen("screen-deck"); };
  $("#btn-quests").onclick = () => { SDQ.Quests.renderList(); SDQ.UI.showScreen("screen-quests"); };
  $("#btn-quests-back").onclick = () => { SDQ.UI.renderMap(); SDQ.UI.showScreen("screen-map"); };
  SDQ.SoundPanel.init();   // sound & music button + settings panel
  $("#btn-deck-back").onclick = () => { SDQ.UI.renderMap(); SDQ.UI.showScreen("screen-map"); };
  $("#btn-reset-progress").onclick = () => SDQ.UI.confirmModal(
    "Reset all progress?", "This clears your stars, designs and concept cards on this computer. It can't be undone.", "Reset",
    () => { SDQ.Save.reset(); SDQ.UI.renderMap(); SDQ.UI.toast("Progress reset."); }
  );
  // click outside a modal does nothing on purpose (so nobody loses a result by accident)

  SDQ.UI.renderMap();
})();
