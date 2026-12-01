import { jsPDF } from 'jspdf';

export interface HistoriaExportable {
  codigo: string;
  nombre: string;
  descripcion: string;
  businessValue: number;
  storyPoints: number;
  sprint?: number | null;
  estado?: string;
  responsable?: string;
  criteriosAceptacion?: string[];
  tareasTecnicas?: string[];
  hallazgoVinculado?: string;
  decisionHumana?: 'aceptada' | 'editada' | 'descartada' | 'pendiente';
}

function descargarArchivo(nombre: string, contenido: string, tipo: string) {
  const blob = new Blob([contenido], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function generarMarkdownBacklog(
  titulo: string,
  resumen: string | null,
  historias: HistoriaExportable[],
): string {
  const fecha = new Date().toLocaleString('es-EC');
  const lineas: string[] = [
    `# ${titulo}`,
    '',
    `- **Generado:** ${fecha}`,
    `- **Total de historias incluidas:** ${historias.length}`,
    '',
  ];

  if (resumen) {
    lineas.push('## Resumen de evaluación', '', resumen, '');
  }

  lineas.push(
    '## Historias de usuario y trazabilidad',
    '',
    '| Código | Historia | BV | SP | Cociente | Decisión |',
    '|---|---|---:|---:|---:|---|',
  );

  for (const h of historias) {
    const cociente =
      h.storyPoints > 0 ? (h.businessValue / h.storyPoints).toFixed(2) : '0.00';
    const decision = h.decisionHumana ?? h.estado ?? 'pendiente';
    lineas.push(
      `| ${h.codigo} | ${h.nombre.replace(/\|/g, '/')} | ${h.businessValue} | ${h.storyPoints} | ${cociente} | ${decision} |`,
    );
  }

  lineas.push('');

  for (const h of historias) {
    lineas.push(`### ${h.codigo} · ${h.nombre}`, '');
    if (h.hallazgoVinculado) {
      lineas.push(`- **Hallazgo / evidencia vinculada:** ${h.hallazgoVinculado}`);
    }
    if (h.decisionHumana) {
      lineas.push(`- **Revisión humana:** ${h.decisionHumana}`);
    }
    if (h.responsable) {
      lineas.push(`- **Responsable:** ${h.responsable}`);
    }
    lineas.push(
      `- **Prioridad:** BV ${h.businessValue} / SP ${h.storyPoints}`,
      '',
      h.descripcion,
      '',
    );

    if (h.tareasTecnicas && h.tareasTecnicas.length > 0) {
      lineas.push('**Tareas técnicas:**');
      for (const t of h.tareasTecnicas) {
        lineas.push(`- [ ] ${t}`);
      }
      lineas.push('');
    }

    if (h.criteriosAceptacion && h.criteriosAceptacion.length > 0) {
      lineas.push('**Criterios de aceptación:**');
      for (const c of h.criteriosAceptacion) {
        lineas.push(`- ${c}`);
      }
      lineas.push('');
    }
  }

  return lineas.join('\n');
}

export function exportarBacklogMarkdown(
  nombreArchivo: string,
  titulo: string,
  resumen: string | null,
  historias: HistoriaExportable[],
) {
  const md = generarMarkdownBacklog(titulo, resumen, historias);
  descargarArchivo(nombreArchivo, md, 'text/markdown;charset=utf-8');
}

export function exportarBacklogPdf(
  nombreArchivo: string,
  titulo: string,
  resumen: string | null,
  historias: HistoriaExportable[],
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margen = 44;
  const ancho = doc.internal.pageSize.getWidth() - margen * 2;
  const altoPagina = doc.internal.pageSize.getHeight();
  let y = 52;

  const asegurarEspacio = (necesario: number) => {
    if (y + necesario > altoPagina - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const escribirParrafo = (
    texto: string,
    tamano = 10,
    negrita = false,
    color: [number, number, number] = [31, 41, 55],
  ) => {
    doc.setFont('helvetica', negrita ? 'bold' : 'normal');
    doc.setFontSize(tamano);
    doc.setTextColor(...color);
    const lineas = doc.splitTextToSize(texto, ancho) as string[];
    const altoLinea = tamano * 1.4;
    for (const linea of lineas) {
      asegurarEspacio(altoLinea);
      doc.text(linea, margen, y);
      y += altoLinea;
    }
  };

  escribirParrafo(titulo, 16, true, [15, 23, 42]);
  escribirParrafo(
    `Generado: ${new Date().toLocaleString('es-EC')} · Historias: ${historias.length}`,
    9,
    false,
    [100, 116, 139],
  );
  y += 10;

  if (resumen) {
    escribirParrafo('Resumen de evaluación', 12, true, [15, 23, 42]);
    y += 2;
    escribirParrafo(resumen, 10, false);
    y += 10;
  }

  for (const h of historias) {
    asegurarEspacio(60);
    const cociente =
      h.storyPoints > 0 ? (h.businessValue / h.storyPoints).toFixed(2) : '0.00';
    escribirParrafo(`${h.codigo} · ${h.nombre}`, 12, true, [30, 58, 138]);
    escribirParrafo(
      `BV: ${h.businessValue} | SP: ${h.storyPoints} | Cociente: ${cociente}` +
        (h.decisionHumana ? ` | Revisión: ${h.decisionHumana}` : '') +
        (h.responsable ? ` | Responsable: ${h.responsable}` : ''),
      9,
      false,
      [71, 85, 105],
    );
    if (h.hallazgoVinculado) {
      escribirParrafo(`Hallazgo vinculado: ${h.hallazgoVinculado}`, 9, false, [71, 85, 105]);
    }
    y += 3;
    escribirParrafo(h.descripcion, 10, false);

    if (h.tareasTecnicas && h.tareasTecnicas.length > 0) {
      y += 4;
      escribirParrafo('Tareas técnicas:', 10, true);
      for (const t of h.tareasTecnicas) {
        escribirParrafo(`• ${t}`, 9.5, false);
      }
    }

    if (h.criteriosAceptacion && h.criteriosAceptacion.length > 0) {
      y += 4;
      escribirParrafo('Criterios de aceptación:', 10, true);
      for (const c of h.criteriosAceptacion) {
        escribirParrafo(`• ${c}`, 9.5, false);
      }
    }

    y += 12;
  }

  doc.save(nombreArchivo);
}
