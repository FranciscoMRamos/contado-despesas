import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { createBackup, mergeBackup, parseBackup } from '../data/backup';
import { db } from '../data/db';
import { isAndroid } from './native';

/*
 * No Android guarda-se também uma cópia num ficheiro privado da app. Se o sistema
 * limpar a base de dados do WebView, ou se o telemóvel for trocado e o Android
 * restaurar os ficheiros da app, as despesas são recuperadas ao abrir.
 */
const PATH = 'contado-snapshot.json';
const file = { path: PATH, directory: Directory.Data, encoding: Encoding.UTF8 } as const;

export async function restoreSnapshotIfEmpty(): Promise<void> {
  if (!isAndroid || (await db.meta.get('seeded'))) return;
  // O ficheiro temporário só existe se a app foi interrompida a meio da troca.
  for (const path of [PATH, `${PATH}.tmp`]) {
    try {
      const { data } = await Filesystem.readFile({ ...file, path });
      await mergeBackup(parseBackup(data as string));
      return;
    } catch {
      // Primeira utilização: ainda não existe cópia.
    }
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
let writing: Promise<unknown> = Promise.resolve();
export function scheduleSnapshot(): void {
  if (!isAndroid) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    writing = writing
      .then(async () => {
        // Escrever à parte e só depois trocar, para nunca ficar uma cópia a meio.
        await Filesystem.writeFile({ ...file, path: `${PATH}.tmp`, data: JSON.stringify(await createBackup()) });
        await Filesystem.deleteFile(file).catch(() => undefined);
        await Filesystem.rename({ from: `${PATH}.tmp`, to: PATH, directory: Directory.Data, toDirectory: Directory.Data });
      })
      .catch((e) => console.error('snapshot', e));
  }, 800);
}
