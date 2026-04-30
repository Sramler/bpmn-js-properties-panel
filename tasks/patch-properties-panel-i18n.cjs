const fs = require('node:fs');
const path = require('node:path');

const packageRoot = path.resolve(__dirname, '..');
const distFiles = [
  'node_modules/@bpmn-io/properties-panel/dist/index.esm.js',
  'node_modules/@bpmn-io/properties-panel/dist/index.js'
].map(file => path.join(packageRoot, file));

function replaceOnce(source, search, replacement, description) {
  if (source.includes(replacement)) {
    return source;
  }
  if (!source.includes(search)) {
    throw new Error(`Unable to patch @bpmn-io/properties-panel: ${description}`);
  }
  return source.replace(search, replacement);
}

function replaceAll(source, search, replacement, description) {
  if (source.includes(replacement) && !source.includes(search)) {
    return source;
  }
  if (!source.includes(search)) {
    throw new Error(`Unable to patch @bpmn-io/properties-panel: ${description}`);
  }
  return source.split(search).join(replacement);
}

function patchDistFile(file) {
  let source = fs.readFileSync(file, 'utf8');

  source = replaceOnce(
    source,
    `    tooltipLoaded,\n    eventBus\n  } = props;`,
    `    tooltipLoaded,\n    eventBus,\n    translate = translateFallback\n  } = props;`,
    'PropertiesPanel translate prop'
  );

  source = replaceOnce(
    source,
    `  const propertiesPanelContext = {\n    element\n  };`,
    `  const propertiesPanelContext = {\n    element,\n    translate\n  };`,
    'PropertiesPanel translate context'
  );

  source = replaceOnce(
    source,
    `                      key: id,\n                      element: element\n                    });`,
    `                      key: id,\n                      element: element,\n                      translate: translate\n                    });`,
    'top-level group translate prop'
  );

  source = replaceOnce(
    source,
    `    label,\n    shouldOpen = false\n  } = props;`,
    `    label,\n    shouldOpen = false,\n    translate = translateFallback\n  } = props;`,
    'Group translate prop'
  );

  source = replaceAll(
    source,
    `            element: element,\n            key: id\n          });`,
    `            element: element,\n            translate: translate,\n            key: id\n          });`,
    'nested entry translate prop'
  );

  source = replaceOnce(
    source,
    `    autoFocusEntry,\n    ...restProps\n  } = props;`,
    `    autoFocusEntry,\n    translate = translateFallback,\n    ...restProps\n  } = props;`,
    'ListEntry translate prop'
  );

  source = replaceOnce(
    source,
    `      class: classnames('bio-properties-panel-list-entry-header-title', open && 'open'),\n        children: label\n      }),`,
    `      class: classnames('bio-properties-panel-list-entry-header-title', open && 'open'),\n        children: label === '<empty>' ? translate('<empty>') : label\n      }),`,
    'ListEntry empty label translation'
  );

  source = replaceOnce(
    source,
    `      onRemove: onRemove,\n      open: open\n    })]`,
    `      onRemove: onRemove,\n      open: open,\n      translate: translate\n    })]`,
    'ItemsList translate prop'
  );

  source = replaceOnce(
    source,
    `    onRemove,\n    open,\n    ...restProps\n  } = props;`,
    `    onRemove,\n    open,\n    translate = translateFallback,\n    ...restProps\n  } = props;`,
    'ItemsList translate prop'
  );

  source = replaceOnce(
    source,
    `          item: item,\n          open: item === newItem\n        }),`,
    `          item: item,\n          open: item === newItem,\n          translate: translate\n        }),`,
    'List item component translate prop'
  );

  source = replaceOnce(
    source,
    `    onFocus,\n    setValue\n  } = props;`,
    `    onFocus,\n    setValue,\n    translate = translateFallback\n  } = props;`,
    'SimpleEntry translate prop'
  );

  source = replaceAll(
    source,
    `title: "Toggle section"`,
    `title: translate('Toggle section')`,
    'Toggle section title'
  );

  source = replaceAll(
    source,
    `title: "Create new list item"`,
    `title: translate('Create new list item')`,
    'Create new list item title'
  );

  source = replaceAll(
    source,
    `children: "Create"`,
    `children: translate('Create')`,
    'Create label'
  );

  source = replaceAll(
    source,
    "title: `List contains ${items.length} item${items.length != 1 ? 's' : ''}`",
    "title: translate(`List contains {numOfItems} item${items.length != 1 ? 's' : ''}`, { numOfItems: items.length })",
    'List contains title'
  );

  source = replaceAll(
    source,
    `title: "Toggle list item"`,
    `title: translate('Toggle list item')`,
    'Toggle list item title'
  );

  source = replaceAll(
    source,
    `title: "Delete item"`,
    `title: translate('Delete item')`,
    'Delete item title'
  );

  source = replaceAll(
    source,
    `"aria-label": localValue || '<empty>'`,
    `"aria-label": localValue || translate('<empty>')`,
    'SimpleEntry empty aria label'
  );

  fs.writeFileSync(file, source);
}

for (const file of distFiles) {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing dependency file: ${file}`);
  }
  patchDistFile(file);
}

