-- =====================================================================
-- encontrAI — points iniciais (praias e pontos turísticos públicos)
-- Coordenadas APROXIMADAS: revise pelo painel Admin > Editar (dá pra
-- clicar no mapa pra ajustar). Bares/baladas: cadastre pelo app.
-- Rode DEPOIS do 0001_init.sql.
-- =====================================================================

insert into public.places (name, category, city, vibes, description, lat, lng, status) values
-- Santos
('Praia do José Menino', 'praia', 'santos', '{familia,jovem}', 'Começo da orla de Santos, perto do Emissário e da divisa com São Vicente.', -23.9718, -46.3505, 'approved'),
('Praia do Gonzaga', 'praia', 'santos', '{jovem,universitario,familia}', 'O coração da orla: movimento o dia todo, quiosques e o maior jardim de praia do mundo.', -23.9692, -46.3335, 'approved'),
('Praia do Boqueirão (Santos)', 'praia', 'santos', '{familia,jovem}', 'Orla movimentada com ciclovia e o Jardim da Orla.', -23.9705, -46.3225, 'approved'),
('Praia do Embaré', 'praia', 'santos', '{familia}', 'Trecho mais tranquilo da orla, ótimo pra família.', -23.9745, -46.3130, 'approved'),
('Praia da Ponta da Praia', 'praia', 'santos', '{familia}', 'Vista dos navios entrando no porto. Perto do Aquário.', -23.9850, -46.3000, 'approved'),
('Parque Roberto Mário Santini (Emissário)', 'passeio', 'santos', '{familia,jovem,universitario}', 'Pôr do sol, skate e pista de caminhada sobre o mar.', -23.9745, -46.3525, 'approved'),
('Aquário Municipal de Santos', 'passeio', 'santos', '{familia}', 'Clássico das férias com criança.', -23.9862, -46.3030, 'approved'),
('Orquidário de Santos', 'passeio', 'santos', '{familia}', 'Parque zoobotânico no José Menino.', -23.9688, -46.3450, 'approved'),
('Centro Histórico e Bonde Turístico', 'cultura', 'santos', '{familia,universitario}', 'Museu do Café, Rua XV e passeio de bonde.', -23.9345, -46.3265, 'approved'),
('Monte Serrat', 'passeio', 'santos', '{familia}', 'Vista da cidade toda; sobe de funicular.', -23.9395, -46.3305, 'approved'),
('Vila Belmiro', 'cultura', 'santos', '{familia,jovem}', 'Estádio e memorial do Santos FC.', -23.9512, -46.3390, 'approved'),

-- São Vicente
('Praia do Itararé', 'praia', 'sao-vicente', '{jovem,universitario,familia}', 'Faixa larga de areia, esportes e movimento à noite.', -23.9705, -46.3735, 'approved'),
('Praia do Gonzaguinha', 'praia', 'sao-vicente', '{familia}', 'Águas calmas e calçadão cheio de barracas.', -23.9683, -46.3870, 'approved'),
('Praia dos Milionários', 'praia', 'sao-vicente', '{familia}', 'Pequena e tranquila, perto da Ponte Pênsil.', -23.9765, -46.3885, 'approved'),
('Ilha Porchat e Mirante', 'passeio', 'sao-vicente', '{jovem,universitario,familia}', 'Mirante com vista de toda a baía. Pôr do sol imperdível.', -23.9785, -46.3700, 'approved'),
('Ponte Pênsil', 'passeio', 'sao-vicente', '{familia}', 'Cartão postal ligando São Vicente à Praia Grande.', -23.9770, -46.3955, 'approved'),
('Biquinha de Anchieta', 'cultura', 'sao-vicente', '{familia}', 'Fonte histórica no centro, perto do Gonzaguinha.', -23.9660, -46.3895, 'approved'),

-- Praia Grande
('Praia do Canto do Forte', 'praia', 'praia-grande', '{familia,jovem}', 'Ponto mais disputado da Praia Grande, com águas calmas.', -24.0055, -46.4040, 'approved'),
('Praia do Boqueirão (Praia Grande)', 'praia', 'praia-grande', '{jovem,familia}', 'Muito movimento, quiosques e calçadão.', -24.0105, -46.4150, 'approved'),
('Praia da Guilhermina', 'praia', 'praia-grande', '{familia,jovem}', 'Orla com muito comércio e movimento no fim de tarde.', -24.0150, -46.4255, 'approved'),
('Praia da Aviação', 'praia', 'praia-grande', '{familia}', 'Trecho mais familiar da orla.', -24.0225, -46.4385, 'approved'),
('Praia da Ocian', 'praia', 'praia-grande', '{familia,jovem}', 'Orla extensa e movimentada nos fins de semana.', -24.0350, -46.4650, 'approved'),
('Fortaleza de Itaipu', 'cultura', 'praia-grande', '{familia}', 'Forte histórico com trilhas e vista do mar (confira horários de visita).', -24.0185, -46.3955, 'approved'),

-- Guarujá
('Praia das Pitangueiras', 'praia', 'guaruja', '{jovem,universitario}', 'Centrinho do Guarujá: agito, bares e calçadão.', -23.9985, -46.2575, 'approved'),
('Praia da Enseada', 'praia', 'guaruja', '{familia,jovem}', 'A maior do Guarujá, com muita estrutura e quiosques.', -23.9905, -46.2290, 'approved'),
('Praia do Tombo', 'praia', 'guaruja', '{jovem,universitario}', 'Selo Bandeira Azul, ondas e galera do surf.', -24.0085, -46.2715, 'approved'),
('Praia das Astúrias', 'praia', 'guaruja', '{familia,jovem}', 'Entre Pitangueiras e Tombo, com bares e restaurantes.', -24.0035, -46.2665, 'approved'),
('Praia de Pernambuco', 'praia', 'guaruja', '{familia}', 'Areia clara e mar calmo, mais sossegada.', -23.9700, -46.1960, 'approved'),
('Praia do Perequê', 'praia', 'guaruja', '{familia}', 'Vila de pescadores e restaurantes de frutos do mar.', -23.9500, -46.1690, 'approved');
