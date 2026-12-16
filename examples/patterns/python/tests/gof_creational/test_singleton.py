from patterns.gof_creational import singleton
from patterns.gof_creational.singleton import GlobalMetrics, MetricsRegistry, SalesService


def test_le_module_partage_une_instance():
    from patterns.gof_creational.singleton import metrics

    assert metrics is singleton.metrics


def test_new_renvoie_toujours_la_meme_instance():
    a, b = GlobalMetrics(), GlobalMetrics()
    a.increment("sold.jazz", 2)
    assert a is b
    assert b.value("sold.jazz") >= 2  # l'état est partagé, et survit d'un test à l'autre


def test_avec_injection_chaque_test_a_son_instance():
    registry = MetricsRegistry()
    SalesService(registry).sell("jazz", 2)
    assert registry.value("sold.jazz") == 2
