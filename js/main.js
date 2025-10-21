document.addEventListener("DOMContentLoaded", () => {
    const selects = [
        document.getElementById("material1"),
        document.getElementById("material2"),
        document.getElementById("material3")
    ];
    const btnBuscar = document.getElementById("buscarReceita");
    const btnLimpar = document.getElementById("limparSelecao");

    // Cache do JSON para melhor performance
    let receitasCache = null;

    async function carregarMateriais() {
        try {
            const response = await fetch("receitas.json");
            if (!response.ok) throw new Error("Erro ao carregar receitas");
            
            receitasCache = await response.json();
            const materiaisSet = new Set();

            receitasCache.forEach(r => {
                if (Array.isArray(r.materiais)) {
                    r.materiais.forEach(m => materiaisSet.add(m));
                }
            });

            const materiais = Array.from(materiaisSet).sort();

            selects.forEach(sel => {
                // Limpa options existentes exceto o primeiro
                while (sel.children.length > 1) {
                    sel.removeChild(sel.lastChild);
                }
                
                materiais.forEach(mat => {
                    const option = document.createElement("option");
                    option.value = mat;
                    option.textContent = mat;
                    sel.appendChild(option);
                });
            });
        } catch (error) {
            console.error("Erro ao carregar materiais:", error);
            alert("Erro ao carregar os materiais. Verifique o console.");
        }
    }

    function limparSelecao() {
        selects.forEach(sel => sel.value = "");
    }

    async function buscarReceita() {
        try {
            const materiaisEscolhidos = selects
                .map(sel => sel.value)
                .filter(v => v !== "");

            if (materiaisEscolhidos.length === 0) {
                alert("Selecione pelo menos um material.");
                return;
            }

            // Usa cache se disponível, senão carrega
            const receitas = receitasCache || await (await fetch("receitas.json")).json();

            // Encontra TODAS as receitas compatíveis ordenadas por pontuação
            const receitasCompativeis = receitas.map(r => {
                const materiaisReceita = r.materiais || [];
                const pontuacao = materiaisReceita.filter(m => 
                    materiaisEscolhidos.includes(m)
                ).length;
                
                return { receita: r, pontuacao };
            })
            .filter(item => item.pontuacao > 0)
            .sort((a, b) => b.pontuacao - a.pontuacao);

            if (receitasCompativeis.length === 0) {
                alert("Nenhuma receita correspondente encontrada.");
                return;
            }

            // Pega a MELHOR receita (maior pontuação)
            const melhorReceita = receitasCompativeis[0].receita;
            const tituloParam = encodeURIComponent(melhorReceita.titulo);
            window.location.href = `receita.html?titulo=${tituloParam}`;

        } catch (error) {
            console.error("Erro ao buscar receita:", error);
            alert("Erro ao buscar receita. Verifique o console.");
        }
    }

    // Função para tornar as sugestões clicáveis
    function configurarSugestoesClicaveis() {
        const cards = document.querySelectorAll('.receita-card');
        
        cards.forEach(card => {
            card.addEventListener('click', function() {
                const tituloReceita = this.getAttribute('data-receita');
                if (tituloReceita) {
                    const tituloParam = encodeURIComponent(tituloReceita);
                    window.location.href = `receita.html?titulo=${tituloParam}`;
                }
            });
            
            // Adiciona indicação visual que é clicável
            card.title = `Clique para ver a receita: ${card.getAttribute('data-receita')}`;
        });
    }

    btnBuscar.addEventListener("click", buscarReceita);
    btnLimpar.addEventListener("click", limparSelecao);

    carregarMateriais();
    configurarSugestoesClicaveis();
});