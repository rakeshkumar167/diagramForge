/**
 * Converts mxGraph XML to Gliffy JSON format.
 * Maps mxCell elements to Gliffy objects (shapes and connectors).
 */
export function convertToGliffy(xml) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, 'text/xml')
  const cells = doc.querySelectorAll('mxCell')

  const objects = []
  let uid = 0

  cells.forEach((cell) => {
    const id = cell.getAttribute('id')
    const value = cell.getAttribute('value') || ''
    const style = cell.getAttribute('style') || ''
    const source = cell.getAttribute('source')
    const target = cell.getAttribute('target')
    const geometry = cell.querySelector('mxGeometry')

    // Skip root cells (id 0 and 1)
    if (id === '0' || id === '1') return

    const x = parseFloat(geometry?.getAttribute('x')) || 0
    const y = parseFloat(geometry?.getAttribute('y')) || 0
    const width = parseFloat(geometry?.getAttribute('width')) || 120
    const height = parseFloat(geometry?.getAttribute('height')) || 60

    if (source && target) {
      // Edge / connector
      objects.push({
        x: 0,
        y: 0,
        rotation: 0,
        id: uid++,
        uid: `com.gliffy.shape.basic.basic_v1.default.line`,
        width: 100,
        height: 100,
        order: uid,
        lockAspectRatio: false,
        lockShape: false,
        graphic: {
          type: 'Line',
          Line: {
            strokeWidth: 2,
            strokeColor: '#333333',
            fillColor: 'none',
            dashStyle: null,
            startArrow: 0,
            endArrow: 1,
            startArrowRotation: 'auto',
            endArrowRotation: 'auto',
            ortho: true,
            interpolationType: 'linear',
            cornerRadius: 10,
            controlPath: [
              [0, 0],
              [100, 100],
            ],
          },
        },
        children: value
          ? [
              {
                x: 50,
                y: 50,
                rotation: 0,
                id: uid++,
                width: 100,
                height: 20,
                order: 'auto',
                lockAspectRatio: false,
                lockShape: false,
                graphic: {
                  type: 'Text',
                  Text: {
                    tid: null,
                    valign: 'middle',
                    overflow: 'none',
                    vposition: 'none',
                    hposition: 'none',
                    html: `<p style="text-align: center;"><span style="font-size: 12px;">${escapeHtml(value)}</span></p>`,
                  },
                },
              },
            ]
          : [],
        constraints: {
          startConstraint: {
            type: 'StartPositionConstraint',
            StartPositionConstraint: {
              nodeId: parseInt(source) || 0,
              py: 0.5,
              px: 1,
            },
          },
          endConstraint: {
            type: 'EndPositionConstraint',
            EndPositionConstraint: {
              nodeId: parseInt(target) || 0,
              py: 0.5,
              px: 0,
            },
          },
        },
      })
    } else {
      // Shape
      const shapeType = getGliffyShapeType(style)

      objects.push({
        x,
        y,
        rotation: 0,
        id: uid++,
        uid: shapeType.uid,
        width,
        height,
        order: uid,
        lockAspectRatio: false,
        lockShape: false,
        graphic: {
          type: 'Shape',
          Shape: {
            tid: shapeType.tid,
            strokeWidth: 2,
            strokeColor: '#333333',
            fillColor: extractColor(style) || '#FFFFFF',
            gradient: false,
            dropShadow: false,
            state: 0,
            opacity: 1,
          },
        },
        children: value
          ? [
              {
                x: 0,
                y: 0,
                rotation: 0,
                id: uid++,
                width,
                height,
                order: 'auto',
                lockAspectRatio: false,
                lockShape: false,
                graphic: {
                  type: 'Text',
                  Text: {
                    tid: null,
                    valign: 'middle',
                    overflow: 'none',
                    vposition: 'none',
                    hposition: 'none',
                    html: `<p style="text-align: center;"><span style="font-size: 14px; font-weight: bold;">${escapeHtml(value)}</span></p>`,
                  },
                },
              },
            ]
          : [],
      })
    }
  })

  return {
    contentType: 'application/gliffy+json',
    version: '1.3',
    stage: {
      background: '#FFFFFF',
      width: 1024,
      height: 768,
      nodeIndex: uid,
      autoFit: true,
      exportBorder: false,
      gridOn: true,
      snapToGrid: true,
      drawingGuidesOn: true,
      pageBreaksOn: false,
      printGridOn: false,
      printPaper: 'LETTER',
      printShrinkToFit: false,
      printPortrait: true,
      maxWidth: 5000,
      maxHeight: 5000,
      themeData: null,
      viewportType: 'default',
      fitBB: { min: { x: 0, y: 0 }, max: { x: 1024, y: 768 } },
      printModel: {
        pageSize: 'Letter',
        portrait: true,
        fitToOnePage: false,
        displayPageBreaks: false,
      },
      objects,
      layers: [
        {
          guid: 'layer0',
          order: 0,
          name: 'Layer 0',
          active: true,
          locked: false,
          visible: true,
          nodeIndex: uid,
        },
      ],
    },
    metadata: {
      title: 'Architecture Diagram',
      revision: 0,
      exportBorder: false,
    },
  }
}

function getGliffyShapeType(style) {
  if (style.includes('shape=cylinder') || style.includes('shape=mxgraph.flowchart.database')) {
    return {
      uid: 'com.gliffy.shape.basic.basic_v1.default.cylinder',
      tid: 'com.gliffy.stencil.basic.basic_v1.default.cylinder',
    }
  }
  if (style.includes('ellipse') || style.includes('shape=cloud')) {
    return {
      uid: 'com.gliffy.shape.basic.basic_v1.default.circle',
      tid: 'com.gliffy.stencil.basic.basic_v1.default.circle',
    }
  }
  if (style.includes('rhombus') || style.includes('shape=diamond')) {
    return {
      uid: 'com.gliffy.shape.basic.basic_v1.default.diamond',
      tid: 'com.gliffy.stencil.basic.basic_v1.default.diamond',
    }
  }
  // Default: rounded rectangle
  return {
    uid: 'com.gliffy.shape.basic.basic_v1.default.round_rectangle',
    tid: 'com.gliffy.stencil.basic.basic_v1.default.round_rectangle',
  }
}

function extractColor(style) {
  const match = style.match(/fillColor=(#[0-9a-fA-F]{6})/)
  return match ? match[1] : null
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}
