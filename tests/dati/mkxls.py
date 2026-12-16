# Genera i .xls di prova (dati inventati) per tests/dati.
# Uso: python3 tests/dati/mkxls.py tests/dati  (servono xlwt, openpyxl e LibreOffice; PYX = cartella extra dei moduli, facoltativa)
import sys, datetime, subprocess, os
if os.environ.get('PYX'): sys.path.insert(0,os.environ['PYX'])
import xlwt, openpyxl
out=sys.argv[1]
D=lambda s: datetime.datetime.strptime(s,'%d/%m/%Y')
# 1) lista movimenti carta, scritta da xlwt (BIFF8 vero, date come celle data, file piccolo)
wb=xlwt.Workbook(encoding='utf-8');ws=wb.add_sheet('Lista Movimenti')
df=xlwt.easyxf(num_format_str='DD/MM/YYYY');nf=xlwt.easyxf(num_format_str='#,##0.00')
rows=[['Intestatario','MARIO ROSSI'],['Numero Carta','512345******0000'],[],['Lista Movimenti'],
 ['Data acquisto','Data registrazione','Descrizione operazioni','Importo originale','Importo EURO','Commissioni','Valuta'],
 [D('14/11/2026'),D('15/11/2026'),'SUPERMERCATO PROVA MILANO ITA',-45.30,-45.30,0,'EUR'],
 [D('12/11/2026'),D('13/11/2026'),'NEGOZIO ESEMPIO ONLINE',-80,-80,1.60,'EUR'],
 [D('10/11/2026'),D('11/11/2026'),'RIMBORSO NEGOZIO ESEMPIO ITA',15,15,0,'EUR'],
 [D('08/11/2026'),D('09/11/2026'),'HOTEL DI PROVA LONDON GBR',-50,-58.75,0,'GBP'],
 [D('05/11/2026'),D('06/11/2026'),'ABBONAMENTO STREAMING ESEMPIO',0,0,0,'EUR'],
 ['','','Totale Movimenti','',-170.65,'',''],[],
 ['Lista Autorizzazioni'],['Data acquisto','Data registrazione','Descrizione operazioni','Importo originale','Importo EURO'],
 [D('16/11/2026'),'','BAR DI PROVA MILANO ITA',-6.20,-6.20]]
for y,r in enumerate(rows):
  for x,v in enumerate(r):
    if isinstance(v,datetime.datetime): ws.write(y,x,v,df)
    elif isinstance(v,(int,float)): ws.write(y,x,v,nf)
    else: ws.write(y,x,v)
wb.save(os.path.join(out,'lista_movimenti_carta.xls'))
# 2) conto con tante righe (SST lungo con CONTINUE, accenti e caratteri Unicode), salvato da LibreOffice in formato Excel 97
wbx=openpyxl.Workbook();s=wbx.active;s.title='Movimenti'
s.append(['Banca di Prova - Lista movimenti']);s.append(['Conto','000000 - Conto di prova']);s.append([])
s.append(['Data contabile','Data valuta','Descrizione','Accrediti','Addebiti','Descrizione estesa'])
tot_in=0;tot_out=0;n=0
for i in range(400):
  d=datetime.datetime(2026,11,1+i%28)
  if i%10==0: s.append([d,d,'Bonifico in entrata',100+i,None,f'BONIFICO DA SOCIETÀ ESEMPIO N.{i} ŁÓDŹ €']);tot_in+=100+i
  else: s.append([d,d,'Pagamento POS',None,round(1+i*0.37,2),f'PAGAMENTO POS NEGOZIO INVENTATO NUMERO {i:04d} CITTÀ DI PROVA CAFFÈ']);tot_out+=round(1+i*0.37,2)
  n+=1
  s.cell(row=s.max_row,column=1).number_format='DD/MM/YYYY';s.cell(row=s.max_row,column=2).number_format='DD/MM/YYYY'
tmp='/tmp/conto.xlsx';wbx.save(tmp)
subprocess.run(['soffice','--headless','--convert-to','xls:MS Excel 97','--outdir','/tmp',tmp],check=True,capture_output=True)
os.replace('/tmp/conto.xls',os.path.join(out,'movimenti_conto_lungo.xls'))
print(n,round(tot_in,2),round(tot_out,2))
# 3) file minuscolo: il foglio sta nel "mini stream" del contenitore OLE
open('/tmp/mini.csv','w').write('Data;Descrizione;Importo\n2026-11-04;PAGAMENTO POS FARMACIA;-18.5\n')
subprocess.run(['soffice','--headless','--infilter=CSV:59,34,76,1','--convert-to','xls:MS Excel 97','--outdir','/tmp','/tmp/mini.csv'],check=True,capture_output=True)
os.replace('/tmp/mini.xls',os.path.join(out,'mini.xls'))
