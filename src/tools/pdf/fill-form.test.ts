import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { sayer } from '../say';
import { fieldLabel, fillForm, readFields } from './fill-form';

const say = sayer({});

async function makeForm(): Promise<File> {
  const doc = await PDFDocument.create();
  const p1 = doc.addPage([595, 842]);
  const p2 = doc.addPage([595, 842]);
  const form = doc.getForm();
  form.createTextField('applicant.full_name').addToPage(p1, { x: 50, y: 700, width: 300, height: 20 });
  const ic = form.createTextField('icNumber');
  ic.setMaxLength(14);
  ic.addToPage(p1, { x: 50, y: 660, width: 200, height: 20 });
  form.createCheckBox('agree').addToPage(p2, { x: 50, y: 700, width: 15, height: 15 });
  const state = form.createDropdown('state');
  state.addOptions(['Selangor', 'Johor', 'Sabah']);
  state.addToPage(p1, { x: 50, y: 620, width: 200, height: 20 });
  const gender = form.createRadioGroup('gender');
  gender.addOptionToPage('L', p1, { x: 50, y: 580, width: 15, height: 15 });
  gender.addOptionToPage('P', p1, { x: 80, y: 580, width: 15, height: 15 });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'borang.pdf', { type: 'application/pdf' });
}

describe('fill PDF form', () => {
  it('lists every answerable field with its type, options and page', async () => {
    const fields = await readFields(await makeForm(), say);
    expect(fields.map((f) => `${f.name}:${f.kind}:${f.page}`)).toEqual([
      'applicant.full_name:text:1', 'icNumber:text:1', 'state:dropdown:1', 'gender:radio:1', 'agree:checkbox:2',
    ]);
    expect(fields.find((f) => f.name === 'state')!.options).toEqual(['Selangor', 'Johor', 'Sabah']);
    expect(fields.find((f) => f.name === 'icNumber')!.maxLength).toBe(14);
  });

  it('writes answers that read back, honouring a max length', async () => {
    const file = await makeForm();
    const { bytes, filled, filename } = await fillForm(file, {
      'applicant.full_name': 'Siti binti Ahmad', icNumber: '880101-14-5678-EXTRA', state: 'Johor', gender: 'P', agree: true,
    }, false, say);
    expect(filled).toBe(5);
    expect(filename).toBe('borang-filled.pdf');
    const back = (await PDFDocument.load(bytes)).getForm();
    expect(back.getTextField('applicant.full_name').getText()).toBe('Siti binti Ahmad');
    expect(back.getTextField('icNumber').getText()).toBe('880101-14-5678');
    expect(back.getDropdown('state').getSelected()).toEqual(['Johor']);
    expect(back.getRadioGroup('gender').getSelected()).toBe('P');
    expect(back.getCheckBox('agree').isChecked()).toBe(true);
  });

  it('flattening leaves no fields behind', async () => {
    const { bytes } = await fillForm(await makeForm(), { 'applicant.full_name': 'Ali' }, true, say);
    expect((await PDFDocument.load(bytes)).getForm().getFields()).toHaveLength(0);
  });

  it('refuses characters the form font cannot draw, in words', async () => {
    await expect(fillForm(await makeForm(), { 'applicant.full_name': 'Ali 😀' }, false, say)).rejects.toThrow(/character this form cannot draw/);
  });

  it('makes readable labels from field names', () => {
    expect(fieldLabel('applicant.full_name')).toBe('Full name');
    expect(fieldLabel('icNumber')).toBe('Ic Number');
    expect(fieldLabel('Nama Penuh')).toBe('Nama Penuh');
  });
});
