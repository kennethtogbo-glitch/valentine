import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.drawing.image import Image as XLImage
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles.differential import DifferentialStyle
from openpyxl.styles.numbers import NumberFormat
from openpyxl.comments import Comment

OUT = sys.argv[1]; LOGO = sys.argv[2]
NAVY, INDIGO, BRASS, MUTED, LINE, PAPER, INPUT = '141C33', '24346B', 'C4A052', '555B70', 'D9DCE3', 'F6F6F8', 'FBF7EA'
F = lambda **k: Font(name='Arial', **k)
thin = Side(style='thin', color=LINE)
box = Border(top=thin, bottom=thin, left=thin, right=thin)
inp = PatternFill('solid', fgColor=INPUT)
navy = PatternFill('solid', fgColor=NAVY)
paper = PatternFill('solid', fgColor=PAPER)
FIRM = ['Akouete & Partners', '[Street address], Lomé, Togo', 'RCCM [TG-LOM-____-B-_____] · NIF [__________]', 'hello@akouetepartners.com · www.akouetepartners.com · [+228 __ __ __ __]']
CUR = ['XOF', 'NGN', 'GHS', 'USD', 'EUR']
wb = Workbook()

def base(ws, widths):
    ws.sheet_view.showGridLines = False
    for col, w in widths.items(): ws.column_dimensions[col].width = w
    for row in ws.iter_rows(min_row=1, max_row=80, max_col=8):
        for c in row: c.font = F(size=10)

# ---------- Read me ----------
ws = wb.active; ws.title = 'Read me'; base(ws, {'A': 3, 'B': 110})
ws['B2'] = 'Akouete & Partners – quotes, invoices and receipts'; ws['B2'].font = F(size=16, bold=True, color=NAVY)
lines = [
 'How to use this workbook',
 '1. Keep this file as your master. For each new document, copy the sheet (right-click the tab > Move or Copy > Create a copy) and rename it, e.g. INV-2027-0001.',
 '2. Only edit the yellow cells. Type the date yourself (do not use =TODAY(), which changes every day). Totals, tax and balance are calculated automatically.',
 '3. Choose the currency in the yellow currency cell (XOF = FCFA, NGN, GHS, USD, EUR). FCFA amounts show without decimals.',
 '4. Prices for each package and currency are on the "Price list" sheet. They match the website; change both together.',
 '5. To send: File > Save as / Export > PDF, only the active sheet. Attach "Payment instructions" if the client needs it.',
 '6. Record every invoice on the "Register" sheet and update its status when paid. Overdue days are calculated for you.',
 '',
 'Note: invoices created in the website back office (Invoices > Print) use the same numbering (INV-year-0001). Use this workbook only for invoices you do not create there, and continue the same numbers.',
 'Tax: the tax rate is 0% by default. Ask your accountant which rate applies (VAT in Togo is 18% for taxable services) and whether to show it.',
 'Example row: the Invoice sheet is filled with one example line so you can see the expected format. Replace it.',
]
for i, t in enumerate(lines):
    c = ws.cell(row=4 + i, column=2, value=t); c.alignment = Alignment(wrap_text=True, vertical='top')
    c.font = F(size=11, bold=(i == 0), color=INDIGO if i == 0 else '1E2235')

# ---------- Price list ----------
pl = wb.create_sheet('Price list'); base(pl, {'A': 3, 'B': 34, 'C': 16, 'D': 16, 'E': 16, 'F': 16, 'G': 16, 'H': 18})
pl['B2'] = 'Price list (excluding taxes)'; pl['B2'].font = F(size=14, bold=True, color=NAVY)
hdr = ['Package', 'XOF (FCFA)', 'NGN', 'GHS', 'USD', 'EUR', 'Billing']
for j, h in enumerate(hdr):
    c = pl.cell(row=4, column=2 + j, value=h); c.font = F(size=10, bold=True, color='FFFFFF'); c.fill = navy; c.border = box
rows = [['Starter (build + 3 months running)', 300000, 750000, 6500, 500, 450, 'One-off'], ['Pilot (2 weeks, fixed price)', 900000, 2250000, 19500, 1500, 1400, 'One-off'],
        ['Build (from)', 2400000, 6000000, 52000, 4000, 3700, 'One-off'], ['Run (from)', 360000, 900000, 7800, 600, 550, 'Per month'],
        ['Extra hour (Run plan)', 45000, 112500, 975, 75, 70, 'Per hour']]
for i, r in enumerate(rows):
    for j, v in enumerate(r):
        c = pl.cell(row=5 + i, column=2 + j, value=v); c.border = box; c.fill = inp if 1 <= j <= 5 else PatternFill()
        c.number_format = '#,##0' if 1 <= j <= 5 else 'General'
pl['B11'] = 'Source: the prices set on the website (seed values, December 2026). Local prices were converted from USD at approximate rates and rounded; review them with your partners.'
pl['B11'].font = F(size=9, italic=True, color=MUTED)
pl['B12'] = 'Payment terms: Starter and Pilot 50% on signature, 50% on hand-over. Run invoiced monthly in advance.'; pl['B12'].font = F(size=9, italic=True, color=MUTED)

# ---------- Invoice / Quote / Receipt builder ----------
def document(title, kind):
    ws = wb.create_sheet(title); base(ws, {'A': 3, 'B': 46, 'C': 10, 'D': 18, 'E': 20, 'F': 3})
    for r in range(1, 4):
        ws.row_dimensions[r].height = 22
        for col in 'ABCDEF': ws[f'{col}{r}'].fill = navy
    for col in 'ABCDEF': ws[f'{col}3'].border = Border(bottom=Side(style='medium', color=BRASS))
    img = XLImage(LOGO); img.width, img.height = 196, 42; ws.add_image(img, 'B2')
    ws.row_dimensions[1].height = 12
    ws['E2'] = kind.upper(); ws['E2'].font = F(size=18, bold=True, color=BRASS); ws['E2'].alignment = Alignment(horizontal='right', vertical='center')
    for i, t in enumerate(FIRM):
        c = ws.cell(row=5 + i, column=2, value=t); c.font = F(size=9, color=MUTED, bold=(i == 0))
    prefix = {'Invoice': 'INV', 'Quote': 'QUO', 'Receipt': 'REC'}[kind]
    meta = [('Number', f'{prefix}-2027-0001'), ('Date', __import__('datetime').date(2027, 1, 15)), ('Due date' if kind == 'Invoice' else ('Valid until' if kind == 'Quote' else 'Invoice paid'), '=D6+7' if kind == 'Invoice' else ('=D6+30' if kind == 'Quote' else 'INV-2027-0001')), ('Currency', 'XOF')]
    for i, (k, v) in enumerate(meta):
        r = 5 + i; ws.cell(row=r, column=4, value=k).font = F(size=9, color=MUTED); ws.cell(row=r, column=4).alignment = Alignment(horizontal='right')
        c = ws.cell(row=r, column=5, value=v); c.font = F(size=10, bold=True); c.alignment = Alignment(horizontal='right')
        if not str(v).startswith('=') or kind != 'Invoice' or k == 'Date': c.fill = inp
        if k in ('Date', 'Due date', 'Valid until'): c.number_format = 'dd mmm yyyy'
    ws['E6'].fill = inp
    # fix the date formula cell refs (date is E6)
    if kind == 'Invoice': ws['E7'] = '=E6+7'
    if kind == 'Quote': ws['E7'] = '=E6+30'
    dv = DataValidation(type='list', formula1='"' + ','.join(CUR) + '"', allow_blank=False); ws.add_data_validation(dv); dv.add('E8')
    ws['E8'].comment = Comment('XOF = FCFA. Choose the currency the client pays in.', 'Akouete & Partners')
    ws['B11'] = 'BILL TO' if kind != 'Receipt' else 'RECEIVED FROM'; ws['B11'].font = F(size=9, bold=True, color=INDIGO)
    for i, t in enumerate(['[Client legal name]', '[Contact name]', '[Address]', '[Tax number, if any]']):
        c = ws.cell(row=12 + i, column=2, value=t); c.fill = inp; c.font = F(size=10, bold=(i == 0))
    ws['D11'] = 'PROJECT'; ws['D11'].font = F(size=9, bold=True, color=INDIGO)
    ws['D12'] = '[Engagement ref, e.g. AP-2027-0001]'; ws['D12'].fill = inp
    ws.merge_cells('D12:E12')
    r0 = 17
    for j, h in enumerate(['Description', 'Qty', 'Unit price', 'Amount']):
        c = ws.cell(row=r0, column=2 + j, value=h); c.font = F(size=10, bold=True, color='FFFFFF'); c.fill = navy; c.border = box
        c.alignment = Alignment(horizontal='left' if j == 0 else 'right')
    n = 8
    for i in range(n):
        r = r0 + 1 + i
        for j in range(4): ws.cell(row=r, column=2 + j).border = box
        for j in range(3): ws.cell(row=r, column=2 + j).fill = inp
        ws.cell(row=r, column=5, value=f'=IF(OR(C{r}="",D{r}=""),"",C{r}*D{r})')
        ws.cell(row=r, column=3).alignment = Alignment(horizontal='right')
    ex = r0 + 1
    if kind != 'Receipt':
        ws.cell(row=ex, column=2, value='Pilot – fixed price, 50% at kickoff (example – replace)'); ws.cell(row=ex, column=3, value=1); ws.cell(row=ex, column=4, value=450000)
    else:
        ws.cell(row=ex, column=2, value='Payment for INV-2027-0001 (example – replace)'); ws.cell(row=ex, column=3, value=1); ws.cell(row=ex, column=4, value=450000)
    last = r0 + n; t = last + 1
    money = [f'D{r0+1}:E{last}']
    labels = [('Subtotal', f'=SUM(E{r0+1}:E{last})'), ('Tax rate', 0), ('Tax', f'=ROUND(E{t}*E{t+1},2)'), ('Total' if kind != 'Receipt' else 'Amount received', f'=E{t}+E{t+2}')]
    if kind == 'Invoice': labels += [('Already paid', 0), ('Balance due', f'=E{t+3}-E{t+4}')]
    for i, (k, v) in enumerate(labels):
        r = t + i; ws.cell(row=r, column=4, value=k).alignment = Alignment(horizontal='right')
        c = ws.cell(row=r, column=5, value=v); c.border = box
        bold = k in ('Total', 'Balance due', 'Amount received')
        ws.cell(row=r, column=4).font = F(size=10, bold=bold); c.font = F(size=11 if bold else 10, bold=bold)
        if k == 'Tax rate': c.number_format = '0.0%'; c.fill = inp
        elif k == 'Already paid': c.fill = inp; money.append(f'E{r}')
        else: money.append(f'E{r}')
    for rng in money:
        for row in ws[rng] if ':' in rng else [[ws[rng]]]:
            for c in row: c.number_format = '#,##0.00'
    cf = DifferentialStyle(numFmt=NumberFormat(numFmtId=170, formatCode='#,##0'))
    from openpyxl.formatting.rule import Rule
    for rng in money:
        rule = Rule(type='expression', dxf=cf, formula=['$E$8="XOF"']); ws.conditional_formatting.add(rng, rule)
    ws.cell(row=t + len(labels) - 1, column=5).fill = PatternFill('solid', fgColor='F3EEDF')
    ws.cell(row=t + len(labels) - 1, column=3, value='=E8').font = F(size=10, bold=True, color=MUTED)
    ws.cell(row=t + len(labels) - 1, column=3).alignment = Alignment(horizontal='right')
    nr = t + len(labels) + 1
    notes = {
        'Invoice': ['HOW TO PAY – quote the invoice number as the reference', 'Bank transfer: Akouete & Partners · [Bank] · IBAN [TG__ ____ ____ ____ ____ ____ ___] · SWIFT [________]', 'Mobile money: Flooz [__ __ __ __] · Mixx by Yas [__ __ __ __]', 'Card or mobile money from other countries: [payment link]', 'Payment due by the due date above. Bank and transfer fees are paid by the sender.'],
        'Quote': ['TERMS', 'Prices exclude taxes where they apply. Third-party software and usage fees are paid at cost.', 'Payment: 50% on signature, 50% on hand-over (Run plans monthly in advance).', 'This quote is valid until the date above. To accept, sign below or reply by email.', 'Accepted by (name, signature, date): ____________________________________________'],
        'Receipt': ['PAYMENT DETAILS', 'Method: [Bank transfer / Flooz / Mixx by Yas / card]  ·  Reference: [transaction ID]', 'Received with thanks.', 'Signed for Akouete & Partners: ______________________'],
    }[kind]
    for i, tx in enumerate(notes):
        c = ws.cell(row=nr + i, column=2, value=tx); c.font = F(size=9, bold=(i == 0), color=INDIGO if i == 0 else '1E2235')
        if '[' in tx: c.fill = inp
    ws.print_area = f'A1:F{nr + len(notes) + 1}'
    ws.page_setup.paperSize = ws.PAPERSIZE_A4; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_margins.left = ws.page_margins.right = 0.5
    return ws

document('Invoice', 'Invoice'); document('Quote', 'Quote'); document('Receipt', 'Receipt')

# ---------- Register ----------
rg = wb.create_sheet('Register'); base(rg, {'A': 3, 'B': 17, 'C': 13, 'D': 28, 'E': 9, 'F': 15, 'G': 13, 'H': 13})
rg.column_dimensions['I'].width = 13; rg.column_dimensions['J'].width = 14
rg['B2'] = 'Invoice register'; rg['B2'].font = F(size=14, bold=True, color=NAVY)
heads = ['Invoice no.', 'Issue date', 'Client', 'Currency', 'Amount', 'Due date', 'Status', 'Paid date', 'Days overdue']
for j, h in enumerate(heads):
    c = rg.cell(row=4, column=2 + j, value=h); c.font = F(size=10, bold=True, color='FFFFFF'); c.fill = navy; c.border = box
st = DataValidation(type='list', formula1='"Draft,Sent,Paid,Overdue,Cancelled"'); rg.add_data_validation(st)
cu = DataValidation(type='list', formula1='"' + ','.join(CUR) + '"'); rg.add_data_validation(cu)
for i in range(60):
    r = 5 + i
    for j in range(9):
        c = rg.cell(row=r, column=2 + j); c.border = box; c.font = F(size=10)
        if j < 8: c.fill = inp
    for col in 'CGI': rg[f'{col}{r}'].number_format = 'dd mmm yyyy'
    rg[f'F{r}'].number_format = '#,##0.00'
    rg[f'J{r}'] = f'=IF(OR(G{r}="",H{r}="Paid",H{r}="Cancelled"),"",MAX(0,TODAY()-G{r}))'
    st.add(f'H{r}'); cu.add(f'E{r}')
ex = ['INV-2027-0001', '=DATE(2027,1,15)', 'Example Holdings SA (example)', 'XOF', 450000, '=C5+7', 'Sent', '']
for j, v in enumerate(ex): rg.cell(row=5, column=2 + j, value=v)
rg['B67'] = 'Totals by currency (unpaid, excluding cancelled):'; rg['B67'].font = F(size=10, bold=True, color=INDIGO)
for i, cc in enumerate(CUR):
    r = 68 + i; rg[f'B{r}'] = cc
    rg[f'C{r}'] = f'=SUMIFS($F$5:$F$64,$E$5:$E$64,B{r},$H$5:$H$64,"<>Paid",$H$64:$H$64,"<>Cancelled")'
    rg[f'C{r}'] = f'=SUMIFS($F$5:$F$64,$E$5:$E$64,B{r},$H$5:$H$64,"<>Paid")-SUMIFS($F$5:$F$64,$E$5:$E$64,B{r},$H$5:$H$64,"Cancelled")'
    rg[f'C{r}'].number_format = '#,##0.00'
rg.freeze_panes = 'B5'
order = ['Read me', 'Invoice', 'Quote', 'Receipt', 'Register', 'Price list']
wb._sheets = [wb[n] for n in order]; wb.active = 1
wb.save(OUT); print('saved')
