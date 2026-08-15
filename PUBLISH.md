# 🚀 Publicando o jogokart no GitHub

Este repositório já está inicializado e o **commit inicial** já foi feito.
Siga um dos métodos abaixo para conectar e fazer o `push` para
`https://github.com/henrimory/jogokart.git`.

---

## ✅ Pré-requisitos

- Git 2.x instalado (`git --version`).
- Acesso de **push** ao repositório `henrimory/jogokart` no GitHub.
- Autenticação configurada. Escolha **uma** das opções abaixo.

---

## 🔐 Opção 1 — GitHub CLI (recomendado)

```bash
# Login (uma única vez)
gh auth login

# Publicar
git push -u origin main
```

> Se o `gh` CLI já estiver autenticado, o Credential Manager cuida do resto.

---

## 🔐 Opção 2 — Git Credential Manager + HTTPS

```bash
git push -u origin main
```

Na primeira vez, o navegador vai abrir pedindo autorização no GitHub.

---

## 🔐 Opção 3 — Personal Access Token (PAT) inline

Use **apenas** se as opções acima falharem. O token **não** é salvo em disco.

### PowerShell
```powershell
.\publish-to-github.ps1 -Token "ghp_xxxxxxxxxxxxxxxxxxxx"
```

### CMD
```bat
publish-to-github.bat ghp_xxxxxxxxxxxxxxxxxxxx
```

> ⚠️ O token fica visível no histórico do shell. Use apenas em ambiente seguro.

---

## 🆘 Se o push for rejeitado por causa de histórico divergente

Se você marcou "Initialize with README" ou outra opção ao criar o repo remoto,
o GitHub já tem um commit inicial. Resolva com rebase:

```bash
git pull --rebase --autostash origin main
git push -u origin main
```

---

## 📋 Checklist pós-push

Depois do primeiro `push`, vá em **Settings → General** do repositório:

- [ ] Adicionar **About / Topics** (ex.: `game`, `canvas`, `html5`, `vanilla-js`)
- [ ] Ativar **Issues** (se quiser feedback)
- [ ] Configurar **GitHub Pages** → branch `main`, root
- [ ] Adicionar **description** curta

Depois em **Settings → Branches**:

- [ ] Proteger `main` (require PR + review)

---

## 🧪 Verificação final

```bash
git remote -v
# origin  https://github.com/henrimory/jogokart.git (fetch)
# origin  https://github.com/henrimory/jogokart.git (push)

git log --oneline --decorate
# d3d1690 (HEAD -> main, origin/main) chore: initial commit ...
```

Pronto. Seu projeto está publicado. 🎉
