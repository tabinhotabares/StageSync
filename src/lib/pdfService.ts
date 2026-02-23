import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Project, BudgetItem } from '@/types/project';
import { format } from 'date-fns';

export const pdfService = {
    generateBudgetPDF: (project: Project, items: BudgetItem[]) => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // 1. Cabeçalho Premium
        doc.setFillColor(23, 23, 23); // Dark background
        doc.rect(0, 0, pageWidth, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text("Planilha Orçamentária Executiva", 15, 20);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`StageSync AI - Sistema de Gestão Cultural`, 15, 30);
        doc.text(`Data: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, pageWidth - 15, 30, { align: 'right' });

        // 2. Informações do Projeto
        doc.setTextColor(40, 40, 40);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(project.name, 15, 55);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Lei de Incentivo: ${project.law.toUpperCase()}`, 15, 62);
        doc.text(`Status: ${project.status}`, 15, 67);

        // 3. Resumo Financeiro em Cards (Simulados)
        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(245, 245, 245);
        doc.roundedRect(15, 75, 55, 20, 2, 2, 'FD');
        doc.roundedRect(77, 75, 55, 20, 2, 2, 'FD');
        doc.roundedRect(139, 75, 55, 20, 2, 2, 'FD');

        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text("ORÇAMENTO TOTAL", 20, 82);
        doc.text("VALOR CAPTADO", 82, 82);
        doc.text("SALDO EM CONTA", 144, 82);

        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.text(project.budget.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 20, 90);
        doc.text(project.budget.raised.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 82, 90);
        doc.text((project.budget.raised - project.budget.spent).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), 144, 90);

        // 4. Tabela de Rubricas
        const tableRows = items.map(item => [
            item.itemName,
            item.category,
            `${item.quantity}x ${item.unitType}`,
            item.unitValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
            (item.quantity * item.unitValue).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
            item.status.toUpperCase()
        ]);

        autoTable(doc, {
            startY: 110,
            head: [['Item', 'Etapa', 'Qtd', 'Unitário', 'Total', 'Status']],
            body: tableRows,
            theme: 'grid',
            headStyles: { fillColor: [139, 92, 246], textColor: [255, 255, 255], fontStyle: 'bold' },
            styles: { fontSize: 8, cellPadding: 3 },
            columnStyles: {
                0: { cellWidth: 50 },
                4: { halign: 'right', fontStyle: 'bold' },
                5: { halign: 'center' }
            },
            alternateRowStyles: { fillColor: [250, 250, 250] }
        });

        // 5. Rodapé de Assinatura / Validação IA
        const finalY = (doc as any).lastAutoTable.finalY + 20;

        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.setFont('helvetica', 'italic');
        doc.text("Documento gerado eletronicamente por StageSync AI Finance Guard.", 15, finalY);
        doc.text(`ID de Validação: ${project.id.split('-')[0].toUpperCase()}-${Date.now()}`, 15, finalY + 5);

        // Salva o PDF
        doc.save(`Orcamento_${project.name.replace(/\s/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    }
};
