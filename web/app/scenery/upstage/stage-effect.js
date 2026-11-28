// The service panel's carved joinery takes its own normals in the rear plane.
export const servicePanelEffect = {
  id: "service panel",
  fields: [["servicePanel"]],
  shaders: ["scenery/upstage/joinery"],
  hooks: { servicePanel: "withinPanel", panelFace: "joineryFace" },
  pack(buffer, block, frame) {
    buffer.set(frame.state.servicePanel ?? [0, 0, 0, 0], block.offset("servicePanel"));
  },
};
