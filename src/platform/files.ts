import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isAndroid } from './native';

/** Entrega um ficheiro ao utilizador: transferência no navegador, menu de partilha no Android. */
export async function exportFile(name: string, content: string, mime: string): Promise<void> {
  if (isAndroid) {
    const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try {
      await Share.share({ title: name, files: [uri] });
    } catch (e) {
      // Fechar o menu de partilha sem escolher nada não é um erro.
      if (!/cancel/i.test(String((e as Error)?.message))) throw e;
    }
    return;
  }
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
