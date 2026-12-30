// Usage:
//
// 1. 任意のSvelteコンポーネントにインポート
// <script>
//   import { preventEnterKey } from '#lib/actions/prevent_enter_key.js';
// </script>

// 2. formに {@attach preventEnterKey} を追加
// <form {@attach preventEnterKey} method="post">
//   <!-- フォームの内容 -->
// </form>
export function preventEnterKey(node: HTMLElement) {
  node.addEventListener('keydown', handleKeyDown);

  return () => node.removeEventListener('keydown', handleKeyDown);
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
}
