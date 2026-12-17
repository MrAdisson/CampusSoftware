//! Factory · deux cas réels.
//! 1. Fabrique simple : l'URL de connexion choisit l'implémentation de base de données.
//! 2. Factory Method (GoF) : un export commun, dont chaque format crée son propre « writer ».

use std::collections::HashMap;

// #region products
/// Ce dont le code de l'application a besoin. Il ne connaît que ce contrat.
pub trait Database {
    fn kind(&self) -> &'static str;
    fn save(&mut self, collection: &str, id: &str, doc: &str);
    fn find(&self, collection: &str, id: &str) -> Option<&String>;
}

/// Faux pilote, en mémoire, pour que l'exemple tourne sans serveur.
pub struct Store {
    kind: &'static str,
    data: HashMap<String, String>,
}

impl Store {
    fn new(kind: &'static str) -> Self {
        Self {
            kind,
            data: HashMap::new(),
        }
    }
}

impl Database for Store {
    fn kind(&self) -> &'static str {
        self.kind
    }
    fn save(&mut self, collection: &str, id: &str, doc: &str) {
        self.data.insert(format!("{collection}/{id}"), doc.into());
    }
    fn find(&self, collection: &str, id: &str) -> Option<&String> {
        self.data.get(&format!("{collection}/{id}"))
    }
}
// #endregion products

// #region simple-factory
/// Le seul endroit qui connaît les implémentations. Changer de base = changer d'URL.
pub fn create_database(url: &str) -> Result<Box<dyn Database>, String> {
    let scheme = url.split("://").next().unwrap_or_default();
    match scheme {
        "postgres" => Ok(Box::new(Store::new("postgres"))), // PostgresDatabase en vrai
        "mongodb" => Ok(Box::new(Store::new("mongodb"))),
        "memory" => Ok(Box::new(Store::new("memory"))), // pour les tests
        other => Err(format!("Base inconnue : {other}")),
    }
}

/// Le reste de l'application ne voit que `dyn Database`.
pub struct UserRepository {
    db: Box<dyn Database>,
}

impl UserRepository {
    pub fn new(db: Box<dyn Database>) -> Self {
        Self { db }
    }
    pub fn add(&mut self, id: &str, email: &str) {
        self.db.save("users", id, email);
    }
    pub fn exists(&self, id: &str) -> bool {
        self.db.find("users", id).is_some()
    }
}
// #endregion simple-factory

// #region factory-method
pub trait Writer {
    fn write(&mut self, row: &[(&str, &str)]);
    fn done(self: Box<Self>) -> String;
}

/// Le code commun est une méthode par défaut ; `create_writer` est la factory method.
pub trait Exporter {
    fn create_writer(&self) -> Box<dyn Writer>;

    fn export(&self, rows: &[Vec<(&str, &str)>]) -> String {
        let mut writer = self.create_writer();
        for row in rows {
            writer.write(row);
        }
        writer.done()
    }
}

#[derive(Default)]
pub struct CsvWriter {
    lines: Vec<String>,
}

impl Writer for CsvWriter {
    fn write(&mut self, row: &[(&str, &str)]) {
        if self.lines.is_empty() {
            self.lines
                .push(row.iter().map(|(k, _)| *k).collect::<Vec<_>>().join(","));
        }
        self.lines
            .push(row.iter().map(|(_, v)| *v).collect::<Vec<_>>().join(","));
    }
    fn done(self: Box<Self>) -> String {
        self.lines.join("\n")
    }
}

pub struct CsvExporter;

impl Exporter for CsvExporter {
    fn create_writer(&self) -> Box<dyn Writer> {
        Box::new(CsvWriter::default())
    }
}
// #endregion factory-method

// #region closure
/// Sans trait : la fabrique est une fermeture passée en paramètre.
pub fn export_rows<W: Writer>(rows: &[Vec<(&str, &str)>], create_writer: impl Fn() -> W) -> String {
    let mut writer = create_writer();
    for row in rows {
        writer.write(row);
    }
    Box::new(writer).done()
}
// #endregion closure

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn l_url_choisit_l_implementation_et_le_code_ne_change_pas() {
        for url in [
            "postgres://db.local/app",
            "mongodb://db.local/app",
            "memory://",
        ] {
            let db = create_database(url).unwrap();
            assert!(url.starts_with(db.kind()));
            let mut users = UserRepository::new(db);
            users.add("u1", "ada@example.com");
            assert!(users.exists("u1"));
        }
        assert_eq!(
            create_database("oracle://db").err().unwrap(),
            "Base inconnue : oracle"
        );
    }

    #[test]
    fn chaque_format_cree_son_writer() {
        let rows = vec![
            vec![("id", "u1"), ("email", "ada@example.com")],
            vec![("id", "u2"), ("email", "alan@example.com")],
        ];
        let csv = "id,email\nu1,ada@example.com\nu2,alan@example.com";
        assert_eq!(CsvExporter.export(&rows), csv);
        assert_eq!(export_rows(&rows, CsvWriter::default), csv);
    }
}
