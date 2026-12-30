-- Rename district to ward to match Vietnam 2-tier province/ward addresses.
-- PostgreSQL automatically updates chk_sitter_verified_addr and idx_sitter_profiles_search.
ALTER TABLE sitter_profiles
    RENAME COLUMN district TO ward;
