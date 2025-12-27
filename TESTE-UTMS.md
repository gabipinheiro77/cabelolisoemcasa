# Guia de Teste - Tracking de UTMs

## O que foi corrigido:

1. **Captura completa de UTMs**: Agora o sistema captura UTMs tanto da URL atual quanto do localStorage (onde o Utmify armazena)

2. **Parâmetros capturados**:
   - utm_source, utm_medium, utm_campaign, utm_term, utm_content
   - utm_id, utm_source_platform, utm_creative_format, utm_marketing_tactic
   - src, sck, cid
   - fbclid (Facebook), gclid (Google), ttclid (TikTok)
   - gbraid, wbraid (Apple)

3. **Logs no Console**: Adicionado logs para você verificar se as UTMs estão sendo capturadas e enviadas

4. **Removido bloqueios**: Removido os atributos que estavam impedindo a captura de alguns parâmetros (data-utmify-prevent-xcod-sck e data-utmify-prevent-subids)

## Como testar:

### 1. Teste básico com UTMs na URL

Acesse seu site com UTMs na URL, por exemplo:
```
https://seusite.com/?utm_source=facebook&utm_medium=cpc&utm_campaign=teste&utm_content=video1
```

### 2. Verifique o Console do navegador

Abra o Console do navegador (F12) e você verá:
- "UTMs capturadas pelo Utmify:" - mostra o que foi salvo
- "UTMs na URL atual:" - mostra o que está na URL

### 3. Clique no botão de checkout

Quando você clicar no botão "QUERO CABELO LISO", verá no console:
- "UTMs sendo enviadas:" - lista todas as UTMs que estão sendo passadas
- "URL final do checkout:" - a URL completa com todos os parâmetros

### 4. Verifique a URL do checkout

A URL do checkout deve conter todos os parâmetros, exemplo:
```
https://www.ggcheckout.com/checkout/v2/17JVzueN7bQt1qfh3lQV?utm_source=facebook&utm_medium=cpc&utm_campaign=teste&utm_content=video1
```

## Como funciona:

1. **Quando o usuário acessa**: O script do Utmify captura as UTMs da URL e salva no localStorage
2. **Ao clicar no botão**: O sistema:
   - Pega as UTMs salvas no localStorage
   - Pega as UTMs da URL atual (se houver)
   - Combina tudo (prioridade para URL atual)
   - Envia evento de tracking para o Utmify
   - Redireciona com TODAS as UTMs para o checkout

## Testando com Facebook/Instagram Ads:

Quando vier de um anúncio, a URL terá algo como:
```
?utm_source=facebook&utm_medium=paid&fbclid=IwAR2abc123xyz...
```

O sistema vai capturar tanto as UTMs quanto o fbclid.

## Testando com Google Ads:

```
?utm_source=google&utm_medium=cpc&gclid=Cj0KCQ...
```

O sistema vai capturar as UTMs e o gclid.

## Verificando o Tracking no Utmify:

1. Acesse o painel do Utmify
2. Vá em "Eventos"
3. Procure pelo evento "InitiateCheckout"
4. Verifique se os parâmetros estão sendo enviados corretamente

## Problemas comuns:

### UTMs não aparecem no localStorage
- Aguarde 1-2 segundos após carregar a página
- Verifique se o script do Utmify carregou (veja na aba Network)

### UTMs não chegam no checkout
- Abra o console e veja os logs
- Verifique se a URL final do checkout está com os parâmetros
- Se não estiver, tire um print do console e me envie

## Teste completo passo a passo:

1. Limpe o localStorage: `localStorage.clear()` no console
2. Acesse: `https://seusite.com/?utm_source=teste&utm_medium=manual&utm_campaign=debug`
3. Aguarde 2 segundos
4. Abra o console (F12)
5. Digite: `localStorage.getItem('utms')` e pressione Enter
6. Você deve ver as UTMs salvas
7. Clique no botão de checkout
8. Veja no console as UTMs sendo enviadas
9. Verifique se a URL do checkout contém os parâmetros

## Tudo funcionando?

Se você ver:
- ✅ UTMs no localStorage
- ✅ UTMs nos logs do console ao clicar no botão
- ✅ UTMs na URL do checkout

Então está tudo certo! O tracking está funcionando perfeitamente.
