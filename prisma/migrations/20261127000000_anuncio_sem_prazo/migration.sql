-- Feature 025 (ADR-26): anúncio do administrador sem prazo.
-- Só acrescenta uma coluna em `anuncios`, falsa para todos os anúncios que já existem; nenhum anúncio muda.
ALTER TABLE `anuncios` ADD COLUMN `semPrazo` BOOLEAN NOT NULL DEFAULT false;
